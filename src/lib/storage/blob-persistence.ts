import { get, head, put } from "@vercel/blob";
import { promises as fs } from "node:fs";
import path from "node:path";
import { SEED_DATABASE } from "../seed-data";
import type { MarketplaceDatabase } from "../types";
import type { MarketplacePersistence } from "./persistence";

const BLOB_PATHNAME = process.env.MARKETPLACE_BLOB_PATH || "marketplace-db.json";
const LOCAL_DB_FILE = path.join(process.cwd(), "data", "marketplace.json");

type BlobAccess = "public" | "private";

export function hasBlobConfig(): boolean {
  const hasToken = Boolean(process.env.BLOB_READ_WRITE_TOKEN);
  const hasOidc = Boolean(
    process.env.BLOB_STORE_ID && process.env.VERCEL_OIDC_TOKEN
  );
  return hasToken || hasOidc;
}

function getConfiguredAccess(): BlobAccess {
  return process.env.BLOB_ACCESS?.toLowerCase() === "private"
    ? "private"
    : "public";
}

function isBlobAccess(value: string | undefined): value is BlobAccess {
  return value === "public" || value === "private";
}

function isValidDatabase(value: unknown): value is MarketplaceDatabase {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<MarketplaceDatabase>;
  return Array.isArray(candidate.listings) && Array.isArray(candidate.inquiries);
}

async function loadInitialDatabase(): Promise<MarketplaceDatabase> {
  try {
    const raw = await fs.readFile(LOCAL_DB_FILE, "utf-8");
    const parsed: unknown = JSON.parse(raw);
    if (isValidDatabase(parsed)) return parsed;
  } catch {
    // Fall back to the bundled seed data.
  }
  return structuredClone(SEED_DATABASE);
}

async function readBlob(access: BlobAccess): Promise<MarketplaceDatabase | null> {
  try {
    if (access === "private") {
      const result = await get(BLOB_PATHNAME, {
        access: "private",
        useCache: false,
      });
      if (!result || result.statusCode !== 200 || !result.stream) return null;
      const raw = await new Response(result.stream).text();
      const parsed: unknown = JSON.parse(raw);
      return isValidDatabase(parsed) ? parsed : null;
    }

    const metadata = await head(BLOB_PATHNAME);
    const separator = metadata.url.includes("?") ? "&" : "?";
    const response = await fetch(`${metadata.url}${separator}v=${Date.now()}`, {
      cache: "no-store",
    });
    if (!response.ok) return null;
    const parsed: unknown = await response.json();
    return isValidDatabase(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

async function writeBlob(
  db: MarketplaceDatabase,
  access: BlobAccess
): Promise<void> {
  await put(BLOB_PATHNAME, JSON.stringify(db), {
    access,
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
    cacheControlMaxAge: 60,
  });
}

export class VercelBlobPersistence implements MarketplacePersistence {
  async read(): Promise<MarketplaceDatabase> {
    const configured = getConfiguredAccess();
    const fallback: BlobAccess = configured === "public" ? "private" : "public";

    for (const access of [configured, fallback]) {
      const existing = await readBlob(access);
      if (existing) return existing;
    }

    const initial = await loadInitialDatabase();
    try {
      await writeBlob(initial, configured);
    } catch {
      // If the store is configured with the other access level, retry once.
      if (isBlobAccess(fallback) && fallback !== configured) {
        await writeBlob(initial, fallback);
      }
    }
    return initial;
  }

  async write(db: MarketplaceDatabase): Promise<void> {
    const configured = getConfiguredAccess();
    const fallback: BlobAccess = configured === "public" ? "private" : "public";
    try {
      await writeBlob(db, configured);
    } catch (err) {
      try {
        await writeBlob(db, fallback);
      } catch {
        throw err;
      }
    }
  }
}
