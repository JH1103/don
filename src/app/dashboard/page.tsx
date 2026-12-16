import { redirect } from "next/navigation";
import { marketplaceRepo } from "@/lib/storage";
import { DashboardClient } from "@/components/DashboardClient";
import { isAdminAuthenticated } from "@/lib/admin-auth";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ pw?: string }>;
}) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    redirect("/admin/login?next=/dashboard");
  }
  const sp = await searchParams;
  const listings = await marketplaceRepo.getListings();
  return <DashboardClient initialListings={listings} pwStatus={sp.pw ?? null} />;
}
