import type { CarFilterParams, CarListing } from "../types";
import { AdaptivePersistence } from "./adaptive-persistence";
import { JsonMarketplaceRepository } from "./json-adapter";
import type { MarketplaceRepository } from "./repository";

/**
 * Active storage adapter.
 * Uses Vercel Blob when it is connected; otherwise uses local JSON persistence
 * for self-hosted / local development. UI and action contracts stay unchanged.
 */
export const marketplaceRepo: MarketplaceRepository =
  new JsonMarketplaceRepository(new AdaptivePersistence());

export async function getCachedListings(
  filters?: CarFilterParams
): Promise<CarListing[]> {
  // "use cache"; // disabled because cacheComponents is off
  // cacheTag("cars");
  // cacheLife("minutes");
  return marketplaceRepo.getListings(filters);
}

export async function getCachedListingById(
  id: string
): Promise<CarListing | null> {
  // "use cache";
  // cacheTag("cars", `car-${id}`);
  // cacheLife("minutes");
  return marketplaceRepo.getListingById(id);
}
