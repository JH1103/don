"use server";

import { revalidatePath, updateTag } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  createAdminSessionToken,
  getEffectiveAdminPassword,
  isAdminAuthenticated,
  verifyAdminPassword,
} from "@/lib/admin-auth";
import { setStoredAdminPassword } from "@/lib/admin-password-store";
import { ADMIN_COOKIE_NAME } from "@/lib/site-config";
import { marketplaceRepo } from "@/lib/storage";
import type {
  CarListing,
  CreateListingInput,
  ListingStatus,
} from "@/lib/types";

function getErrorMessage(err: unknown): string {
  if (err instanceof Error && err.message) return err.message;
  return "Unknown server error";
}

export interface ActionResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

async function assertAdmin() {
  const ok = await isAdminAuthenticated();
  if (!ok) {
    throw new Error("Unauthorized. Admin login required.");
  }
}

async function shouldUseSecureCookie(): Promise<boolean> {
  if (process.env.NODE_ENV !== "production") return false;
  const h = await headers();
  const proto = h.get("x-forwarded-proto");
  if (proto === "https") return true;
  if (proto === "http") return false;
  const host = (h.get("host") ?? "").toLowerCase();
  if (host.startsWith("localhost") || host.startsWith("127.0.0.1")) return false;
  return true;
}

async function setAdminSessionCookie(token: string) {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: await shouldUseSecureCookie(),
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function adminLoginAction(formData: FormData): Promise<void> {
  const password = String(formData.get("password") ?? "");
  const nextPath = String(formData.get("next") ?? "/dashboard");

  const valid = await verifyAdminPassword(password);
  if (!valid) {
    const safeNext = nextPath.startsWith("/") ? nextPath : "/dashboard";
    redirect(`/admin/login?error=1&next=${encodeURIComponent(safeNext)}`);
  }

  const token = createAdminSessionToken();
  await setAdminSessionCookie(token);

  const safeNext = nextPath.startsWith("/") ? nextPath : "/dashboard";
  redirect(safeNext);
}

export async function adminLogoutAction(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);
  redirect("/");
}

export async function changeAdminPasswordAction(
  formData: FormData
): Promise<void> {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    redirect("/admin/login?next=/dashboard");
  }

  const currentPassword = String(formData.get("currentPassword") ?? "");
  const newPassword = String(formData.get("newPassword") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (newPassword.length < 6) {
    redirect("/dashboard?pw=too_short");
  }
  if (newPassword !== confirmPassword) {
    redirect("/dashboard?pw=mismatch");
  }

  // Verify current password
  const currentOk = await verifyAdminPassword(currentPassword);
  if (!currentOk) {
    redirect("/dashboard?pw=wrong_current");
  }

  await setStoredAdminPassword(newPassword);

  // Refresh session token
  const token = createAdminSessionToken();
  await setAdminSessionCookie(token);

  redirect("/dashboard?pw=changed");
}

export async function createListingAction(
  input: CreateListingInput
): Promise<ActionResult<CarListing>> {
  try {
    await assertAdmin();
    if (!input.make.trim() || !input.model.trim() || !input.sellerName.trim()) {
      return { ok: false, error: "Make, model, and seller name are required." };
    }
    if (!Number.isFinite(input.price) || input.price < 1000) {
      return { ok: false, error: "Price must be at least $1,000." };
    }
    if (!Number.isFinite(input.year) || input.year < 1980 || input.year > 2027) {
      return { ok: false, error: "Please enter a valid model year." };
    }
    if (!Number.isFinite(input.mileage) || input.mileage < 0) {
      return { ok: false, error: "Mileage must be 0 or greater." };
    }

    const created = await marketplaceRepo.createListing(input);
    updateTag("cars");
    revalidatePath("/");
    revalidatePath("/dashboard");
    revalidatePath("/compare");
    revalidatePath("/saved");
    return { ok: true, data: created };
  } catch (err) {
    console.error("createListingAction failed:", err);
    return {
      ok: false,
      error: `Failed to publish listing: ${getErrorMessage(err)}`,
    };
  }
}

export async function updateListingAction(
  id: string,
  patch: Partial<Pick<CarListing, "status" | "price" | "featured">>
): Promise<ActionResult<CarListing>> {
  try {
    await assertAdmin();
    if (patch.price !== undefined && (!Number.isFinite(patch.price) || patch.price < 1000)) {
      return { ok: false, error: "Price must be at least $1,000." };
    }
    const updated = await marketplaceRepo.updateListing(id, patch);
    if (!updated) {
      return { ok: false, error: "Listing not found." };
    }
    updateTag("cars");
    updateTag(`car-${id}`);
    revalidatePath("/");
    revalidatePath(`/cars/${id}`);
    revalidatePath("/dashboard");
    revalidatePath("/compare");
    revalidatePath("/saved");
    return { ok: true, data: updated };
  } catch (err) {
    console.error("updateListingAction failed:", err);
    return {
      ok: false,
      error: `Could not update listing: ${getErrorMessage(err)}`,
    };
  }
}

export async function updateListingStatusAction(
  id: string,
  status: ListingStatus
): Promise<ActionResult<CarListing>> {
  return updateListingAction(id, { status });
}

export async function deleteListingAction(
  id: string
): Promise<ActionResult<{ id: string }>> {
  try {
    await assertAdmin();
    const deleted = await marketplaceRepo.deleteListing(id);
    if (!deleted) {
      return { ok: false, error: "Listing not found." };
    }
    updateTag("cars");
    updateTag(`car-${id}`);
    revalidatePath("/");
    revalidatePath("/dashboard");
    revalidatePath("/compare");
    revalidatePath("/saved");
    return { ok: true, data: { id } };
  } catch (err) {
    console.error("deleteListingAction failed:", err);
    return {
      ok: false,
      error: `Failed to remove listing: ${getErrorMessage(err)}`,
    };
  }
}
