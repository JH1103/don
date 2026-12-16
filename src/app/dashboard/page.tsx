import { redirect } from "next/navigation";
import { marketplaceRepo } from "@/lib/storage";
import { DashboardClient } from "@/components/DashboardClient";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ pw?: string }>;
}) {
  const sp = await searchParams;
  const listings = await marketplaceRepo.getListings();
  return <DashboardClient initialListings={listings} pwStatus={sp.pw ?? null} />;
}
