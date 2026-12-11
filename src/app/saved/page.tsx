import { connection } from "next/server";
import { Suspense } from "react";
import { SavedView } from "@/components/SavedView";
import { marketplaceRepo } from "@/lib/storage";

async function SavedLoader() {
  await connection();
  const listings = await marketplaceRepo.getListings();
  return <SavedView allListings={listings} />;
}

export default function SavedPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="h-72 animate-pulse rounded-2xl bg-slate-200" />
        </div>
      }
    >
      <SavedLoader />
    </Suspense>
  );
}
