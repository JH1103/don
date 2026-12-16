import type { MarketplaceDatabase } from "../types";

export interface MarketplacePersistence {
  read(): Promise<MarketplaceDatabase>;
  write(db: MarketplaceDatabase): Promise<void>;
}
