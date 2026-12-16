import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createAdminSessionToken, isAdminAuthenticated } from "@/lib/admin-auth";
import { ADMIN_COOKIE_NAME } from "@/lib/site-config";
import { marketplaceRepo } from "@/lib/storage";
import { DashboardClient } from "@/components/DashboardClient";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ pw?: string }>;
}) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    // Bypass login for now: auto-issue an admin session and open the dashboard.
    const token = createAdminSessionToken();
    const cookieStore = await cookies();
    cookieStore.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    // reload so the cookie is present for subsequent requests
    redirect("/dashboard");
  }

  const sp = await searchParams;
  const listings = await marketplaceRepo.getListings();

  return <DashboardClient initialListings={listings} pwStatus={sp.pw ?? null} />;
}
