import type { MarketplaceDatabase } from "../types";
import { VercelBlobPersistence, hasBlobConfig } from "./blob-persistence";
import { LocalJsonPersistence } from "./json-adapter";
import type { MarketplacePersistence } from "./persistence";

/**
 * Uses Vercel Blob when a Blob store is connected, otherwise falls back to
 * local JSON persistence for self-hosted/local development.
 */
export class AdaptivePersistence implements MarketplacePersistence {
  private readonly local = new LocalJsonPersistence();
  private readonly blob = new VercelBlobPersistence();

  private get persistence(): MarketplacePersistence {
    return hasBlobConfig() ? this.blob : this.local;
  }

  read(): Promise<MarketplaceDatabase> {
    return this.persistence.read();
  }

  write(db: MarketplaceDatabase): Promise<void> {
    return this.persistence.write(db);
  }
}
