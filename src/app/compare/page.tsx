import { connection } from "next/server";
import { Suspense } from "react";
import { CompareView } from "@/components/CompareView";
import { marketplaceRepo } from "@/lib/storage";

async function CompareLoader() {
  await connection();
  const listings = await marketplaceRepo.getListings();
  return <CompareView allListings={listings} />;
}

export default function ComparePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="h-96 animate-pulse rounded-2xl bg-slate-200" />
        </div>
      }
    >
      <CompareLoader />
    </Suspense>
  );
}
