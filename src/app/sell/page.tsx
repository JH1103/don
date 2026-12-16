import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createAdminSessionToken, isAdminAuthenticated } from "@/lib/admin-auth";
import { ADMIN_COOKIE_NAME } from "@/lib/site-config";
import { SellCarWizard } from "@/components/SellCarWizard";

export default async function SellPage() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    const token = createAdminSessionToken();
    const cookieStore = await cookies();
    cookieStore.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    redirect("/sell");
  }
  return <SellCarWizard />;
}
