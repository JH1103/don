import { cacheLife, cacheTag } from "next/cache";
import { JsonMarketplaceRepository } from "./json-adapter";
import type { CarFilterParams, CarListing } from "../types";
import type { MarketplaceRepository } from "./repository";

/**
 * Active storage adapter.
 * Defaults to local JSON file persistence (`data/marketplace.json`) with zero setup.
 * Swap this instance to a Postgres / Prisma / Supabase implementation of
 * `MarketplaceRepository` without changing UI or action contracts.
 */
export const marketplaceRepo: MarketplaceRepository =
  new JsonMarketplaceRepository();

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
