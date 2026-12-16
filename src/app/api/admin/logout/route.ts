import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { ADMIN_COOKIE_NAME } from "@/lib/site-config";
import { adminLogoutAction } from "@/app/actions";

export async function POST() {
  // Keep route handler for compatibility, but delegate to the same cookie clearing path.
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);
  redirect("/");
}

// Also support server-action style POST imports if needed.
export { adminLogoutAction as action };
