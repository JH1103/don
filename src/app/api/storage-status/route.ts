import { hasBlobConfig } from "@/lib/storage/blob-persistence";
import { marketplaceRepo } from "@/lib/storage";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const checkId = searchParams.get("id");

  const listings = await marketplaceRepo.getListings();
  const newestIds = [...listings]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, 5)
    .map((car) => car.id);

  const found =
    typeof checkId === "string" && checkId.length > 0
      ? await marketplaceRepo.getListingById(checkId)
      : null;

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
    newestIds,
    checkedId: checkId ?? null,
    checkedIdFound: checkId ? Boolean(found) : null,
  });
}
