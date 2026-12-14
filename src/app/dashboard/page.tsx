import { connection } from "next/server";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { DashboardClient } from "@/components/DashboardClient";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { marketplaceRepo } from "@/lib/storage";

async function DashboardLoader() {
  await connection();
  const authed = await isAdminAuthenticated();
  if (!authed) {
    redirect("/admin/login?next=/dashboard");
  }
  const listings = await marketplaceRepo.getListings();

  return <DashboardClient initialListings={listings} />;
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
