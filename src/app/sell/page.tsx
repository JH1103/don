import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { SellCarWizard } from "@/components/SellCarWizard";

export default async function SellPage() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    redirect("/admin/login?next=/sell");
  }
  return <SellCarWizard />;
}
