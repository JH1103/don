import { connection } from "next/server";
import { Suspense } from "react";
import { DashboardClient } from "@/components/DashboardClient";
import { marketplaceRepo } from "@/lib/storage";

async function DashboardLoader() {
  await connection();
  const [listings, inquiries] = await Promise.all([
    marketplaceRepo.getListings(),
    marketplaceRepo.getInquiries(),
  ]);

  return (
    <DashboardClient
      initialListings={listings}
      initialInquiries={inquiries}
    />
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="h-96 animate-pulse rounded-2xl bg-slate-200" />
        </div>
      }
    >
      <DashboardLoader />
    </Suspense>
  );
}
