import { hasBlobConfig } from "@/lib/storage/blob-persistence";
import { marketplaceRepo } from "@/lib/storage";

export async function GET() {
  const listings = await marketplaceRepo.getListings();

  return Response.json({
    blobConfigured: hasBlobConfig(),
    hasReadWriteToken: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
    hasOidc: Boolean(
      process.env.BLOB_STORE_ID && process.env.VERCEL_OIDC_TOKEN
    ),
    blobAccess: process.env.BLOB_ACCESS ?? "public",
    blobPath: process.env.MARKETPLACE_BLOB_PATH ?? "marketplace-db.json",
    listingCount: listings.length,
    latestIds: listings.slice(0, 3).map((car) => car.id),
  });
}
