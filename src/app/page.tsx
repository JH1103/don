import { connection } from "next/server";
import { Suspense } from "react";
import { MarketplaceBrowser } from "@/components/MarketplaceBrowser";
import { marketplaceRepo } from "@/lib/storage";

async function InventoryLoader() {
  await connection();
  const listings = await marketplaceRepo.getListings();
  return <MarketplaceBrowser initialListings={listings} />;
}

function InventorySkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="h-56 animate-pulse rounded-2xl bg-slate-200" />
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((idx) => (
          <div
            key={idx}
            className="h-80 animate-pulse rounded-2xl bg-slate-200"
          />
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<InventorySkeleton />}>
      <InventoryLoader />
    </Suspense>
  );
}
