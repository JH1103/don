import { get, head, put } from "@vercel/blob";
import { promises as fs } from "node:fs";
import path from "node:path";
import { SEED_DATABASE } from "../seed-data";
import type { MarketplaceDatabase } from "../types";
import type { MarketplacePersistence } from "./persistence";

const BLOB_PATHNAME = process.env.MARKETPLACE_BLOB_PATH || "marketplace-db.json";
const LOCAL_DB_FILE = path.join(process.cwd(), "data", "marketplace.json");

type BlobAccess = "public" | "private";
let resolvedAccess: BlobAccess | null = null;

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

function getAccessOrder(): BlobAccess[] {
  const configured = getConfiguredAccess();
  const fallback: BlobAccess = configured === "public" ? "private" : "public";
  if (resolvedAccess === configured) return [configured, fallback];
  if (resolvedAccess === fallback) return [fallback, configured];
  return [configured, fallback];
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
    cacheControlMaxAge: 0,
  });
}

export class VercelBlobPersistence implements MarketplacePersistence {
  async read(): Promise<MarketplaceDatabase> {
    for (const access of getAccessOrder()) {
      const existing = await readBlob(access);
      if (existing) {
        resolvedAccess = access;
        return existing;
      }
    }

    const initial = await loadInitialDatabase();
    for (const access of getAccessOrder()) {
      try {
        await writeBlob(initial, access);
        resolvedAccess = access;
        return initial;
      } catch {
        // Try the other access mode.
      }
    }
    return initial;
  }

  async write(db: MarketplaceDatabase): Promise<void> {
    let lastError: unknown;
    for (const access of getAccessOrder()) {
      try {
        await writeBlob(db, access);
        resolvedAccess = access;
        return;
      } catch (err) {
        lastError = err;
      }
    }
    throw lastError instanceof Error
      ? lastError
      : new Error("Failed to write marketplace data to Vercel Blob.");
  }
}
