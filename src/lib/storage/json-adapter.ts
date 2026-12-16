import { constants as fsConstants, promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import { SEED_DATABASE } from "../seed-data";
import type {
  CarFilterParams,
  CarListing,
  CreateInquiryInput,
  CreateListingInput,
  Inquiry,
  InquiryStatus,
  MarketplaceDatabase,
} from "../types";
import type { MarketplacePersistence } from "./persistence";
import type { MarketplaceRepository } from "./repository";

const LOCAL_DATA_DIR = path.join(process.cwd(), "data");
const LOCAL_DB_FILE = path.join(LOCAL_DATA_DIR, "marketplace.json");
const TMP_DB_FILE = path.join(os.tmpdir(), "apexlane-marketplace.json");

let writeQueue: Promise<unknown> = Promise.resolve();

function isValidDatabase(value: unknown): value is MarketplaceDatabase {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<MarketplaceDatabase>;
  return Array.isArray(candidate.listings) && Array.isArray(candidate.inquiries);
}

function isReadOnlyError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const code = (err as { code?: string }).code;
  return code === "EROFS" || code === "EACCES" || code === "EPERM";
}

async function tryReadJson(filePath: string): Promise<MarketplaceDatabase | null> {
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    const parsed: unknown = JSON.parse(raw);
    return isValidDatabase(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

async function writeFileWithRetry(filePath: string, payload: string): Promise<void> {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  let lastError: unknown;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      await fs.writeFile(filePath, payload, "utf-8");
      return;
    } catch (err) {
      lastError = err;
      if (isReadOnlyError(err)) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 60 * (attempt + 1)));
    }
  }
  throw lastError;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

function enqueueWrite<T>(fn: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(fn, fn);
  writeQueue = next.catch(() => undefined);
  return next;
}

export class LocalJsonPersistence implements MarketplacePersistence {
  private resolvedDbFile: string | null = null;
  private memoryDbFallback: MarketplaceDatabase | null = null;

  async read(): Promise<MarketplaceDatabase> {
    if (this.memoryDbFallback) {
      return this.memoryDbFallback;
    }

    if (this.resolvedDbFile) {
      const existing = await tryReadJson(this.resolvedDbFile);
      if (existing) return existing;
    }

    const localExisting = await tryReadJson(LOCAL_DB_FILE);
    try {
      await fs.mkdir(LOCAL_DATA_DIR, { recursive: true });
      await fs.access(LOCAL_DATA_DIR, fsConstants.W_OK);
      if (localExisting) {
        this.resolvedDbFile = LOCAL_DB_FILE;
        return localExisting;
      }
      const seeded = structuredClone(SEED_DATABASE);
      await writeFileWithRetry(LOCAL_DB_FILE, JSON.stringify(seeded, null, 2));
      this.resolvedDbFile = LOCAL_DB_FILE;
      return seeded;
    } catch (err) {
      if (!isReadOnlyError(err)) {
        throw err;
      }
    }

    const tmpExisting = await tryReadJson(TMP_DB_FILE);
    if (tmpExisting) {
      this.resolvedDbFile = TMP_DB_FILE;
      return tmpExisting;
    }

    const initialData = localExisting
      ? structuredClone(localExisting)
      : structuredClone(SEED_DATABASE);

    try {
      await writeFileWithRetry(TMP_DB_FILE, JSON.stringify(initialData, null, 2));
      this.resolvedDbFile = TMP_DB_FILE;
      return initialData;
    } catch {
      this.memoryDbFallback = initialData;
      return this.memoryDbFallback;
    }
  }

  async write(db: MarketplaceDatabase): Promise<void> {
    if (this.memoryDbFallback) {
      this.memoryDbFallback = db;
      return;
    }

    const payload = JSON.stringify(db, null, 2);
    const targetFile = this.resolvedDbFile ?? LOCAL_DB_FILE;

    try {
      await writeFileWithRetry(targetFile, payload);
      this.resolvedDbFile = targetFile;
    } catch (err) {
      if (!isReadOnlyError(err)) {
        throw err;
      }
      try {
        await writeFileWithRetry(TMP_DB_FILE, payload);
        this.resolvedDbFile = TMP_DB_FILE;
      } catch {
        this.memoryDbFallback = db;
      }
    }
  }
}

export function filterAndSortListings(
  listings: CarListing[],
  filters?: CarFilterParams
): CarListing[] {
  const f = filters ?? {};
  const query = f.query?.trim().toLowerCase() ?? "";

  const filtered = listings.filter((car) => {
    if (f.status && f.status !== "all" && car.status !== f.status) {
      return false;
    }
    if (f.make && f.make !== "all" && car.make !== f.make) {
      return false;
    }
    if (f.bodyType && f.bodyType !== "all" && car.bodyType !== f.bodyType) {
      return false;
    }
    if (f.fuelType && f.fuelType !== "all" && car.fuelType !== f.fuelType) {
      return false;
    }
    if (
      f.transmission &&
      f.transmission !== "all" &&
      car.transmission !== f.transmission
    ) {
      return false;
    }
    if (
      f.sellerType &&
      f.sellerType !== "all" &&
      car.sellerType !== f.sellerType
    ) {
      return false;
    }
    if (typeof f.minPrice === "number" && car.price < f.minPrice) {
      return false;
    }
    if (typeof f.maxPrice === "number" && car.price > f.maxPrice) {
      return false;
    }
    if (typeof f.minYear === "number" && car.year < f.minYear) {
      return false;
    }
    if (typeof f.maxMileage === "number" && car.mileage > f.maxMileage) {
      return false;
    }
    if (query) {
      const haystack = [
        car.title,
        car.make,
        car.model,
        car.trim,
        car.location,
        car.sellerName,
        car.fuelType,
        car.bodyType,
        String(car.year),
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }
    return true;
  });

  const sort = f.sort ?? "featured";
  return [...filtered].sort((a, b) => {
    switch (sort) {
      case "price-asc":
        return a.price - b.price;
      case "price-desc":
        return b.price - a.price;
      case "mileage-asc":
        return a.mileage - b.mileage;
      case "year-desc":
        return b.year - a.year || a.price - b.price;
      case "newest":
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      case "featured":
      default:
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
    }
  });
}

export class JsonMarketplaceRepository implements MarketplaceRepository {
  constructor(
    private readonly persistence: MarketplacePersistence = new LocalJsonPersistence()
  ) {}

  async getListings(filters?: CarFilterParams): Promise<CarListing[]> {
    const db = await this.persistence.read();
    return filterAndSortListings(db.listings, filters);
  }

  async getListingById(id: string): Promise<CarListing | null> {
    const db = await this.persistence.read();
    return db.listings.find((car) => car.id === id) ?? null;
  }

  async createListing(input: CreateListingInput): Promise<CarListing> {
    return enqueueWrite(async () => {
      const db = await this.persistence.read();
      const baseSlug =
        slugify(`${input.make}-${input.model}-${input.year}`) || "vehicle";
      const suffix = Math.random().toString(36).slice(2, 6);
      const id = `${baseSlug}-${suffix}`;

      const cleanImages = input.images
        .map((url) => url.trim())
        .filter(Boolean);

      const newListing: CarListing = {
        id,
        title: `${input.year} ${input.make} ${input.model}`.trim(),
        make: input.make.trim(),
        model: input.model.trim(),
        trim: input.trim.trim() || "Standard",
        year: input.year,
        price: input.price,
        mileage: input.mileage,
        bodyType: input.bodyType,
        fuelType: input.fuelType,
        transmission: input.transmission,
        drivetrain: input.drivetrain,
        exteriorColor: input.exteriorColor.trim() || "Metallic Silver",
        interiorColor: input.interiorColor.trim() || "Obsidian Black",
        engine: input.engine.trim() || `${input.fuelType} Powertrain`,
        horsepower: input.horsepower || 250,
        zeroToSixty: input.zeroToSixty.trim() || "5.5s",
        rangeOrMpg: input.rangeOrMpg.trim() || "28 MPG combined",
        vin:
          input.vin.trim().toUpperCase() ||
          `APX${Date.now().toString().slice(-14)}`,
        location: input.location.trim() || "United States",
        sellerType: input.sellerType,
        sellerName: input.sellerName.trim(),
        sellerRating: input.sellerType === "dealer" ? 4.8 : 5.0,
        sellerResponseTime:
          input.sellerType === "dealer" ? "Under 1 hr" : "Within 2 hrs",
        sellerVerified: input.sellerType === "dealer",
        status: "available",
        featured: false,
        images:
          cleanImages.length > 0
            ? cleanImages
            : [
                "/cars/porsche-911.svg",
                "/cars/studio-cockpit.svg",
                "/cars/studio-detail.svg",
              ],
        highlights:
          input.highlights.length > 0
            ? input.highlights
            : ["Clean Title", "Ready for Inspection"],
        features: input.features,
        description: input.description.trim(),
        createdAt: new Date().toISOString(),
      };

      db.listings.unshift(newListing);
      await this.persistence.write(db);
      return newListing;
    });
  }

  async updateListing(
    id: string,
    patch: Partial<Pick<CarListing, "status" | "price" | "featured">>
  ): Promise<CarListing | null> {
    return enqueueWrite(async () => {
      const db = await this.persistence.read();
      const idx = db.listings.findIndex((car) => car.id === id);
      if (idx === -1) return null;

      db.listings[idx] = {
        ...db.listings[idx],
        ...patch,
      };
      await this.persistence.write(db);
      return db.listings[idx];
    });
  }

  async deleteListing(id: string): Promise<boolean> {
    return enqueueWrite(async () => {
      const db = await this.persistence.read();
      const initialLength = db.listings.length;
      db.listings = db.listings.filter((car) => car.id !== id);
      if (db.listings.length === initialLength) return false;
      db.inquiries = db.inquiries.filter((inq) => inq.carId !== id);
      await this.persistence.write(db);
      return true;
    });
  }

  async getInquiries(carId?: string): Promise<Inquiry[]> {
    const db = await this.persistence.read();
    const list = carId
      ? db.inquiries.filter((inq) => inq.carId === carId)
      : db.inquiries;
    return [...list].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async createInquiry(input: CreateInquiryInput): Promise<Inquiry | null> {
    return enqueueWrite(async () => {
      const db = await this.persistence.read();
      const car = db.listings.find((item) => item.id === input.carId);
      if (!car) return null;

      const inquiry: Inquiry = {
        id: `inq-${Date.now().toString(36)}`,
        carId: car.id,
        carTitle: car.title,
        sellerName: car.sellerName,
        type: input.type,
        buyerName: input.buyerName.trim(),
        buyerEmail: input.buyerEmail.trim(),
        buyerPhone: input.buyerPhone.trim(),
        preferredDate: input.preferredDate?.trim() || undefined,
        offerAmount: input.offerAmount,
        message: input.message.trim(),
        status: "new",
        createdAt: new Date().toISOString(),
      };

      db.inquiries.unshift(inquiry);
      await this.persistence.write(db);
      return inquiry;
    });
  }

  async updateInquiryStatus(
    id: string,
    status: InquiryStatus
  ): Promise<Inquiry | null> {
    return enqueueWrite(async () => {
      const db = await this.persistence.read();
      const idx = db.inquiries.findIndex((inq) => inq.id === id);
      if (idx === -1) return null;

      db.inquiries[idx] = {
        ...db.inquiries[idx],
        status,
      };
      await this.persistence.write(db);
      return db.inquiries[idx];
    });
  }
}
