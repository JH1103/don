"use server";

import { revalidatePath, updateTag } from "next/cache";
import { marketplaceRepo } from "@/lib/storage";
import type {
  CarListing,
  CreateInquiryInput,
  CreateListingInput,
  Inquiry,
  InquiryStatus,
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

export async function createListingAction(
  input: CreateListingInput
): Promise<ActionResult<CarListing>> {
  try {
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

export async function createInquiryAction(
  input: CreateInquiryInput
): Promise<ActionResult<Inquiry>> {
  try {
    if (!input.buyerName.trim() || !input.buyerEmail.trim() || !input.message.trim()) {
      return {
        ok: false,
        error: "Name, email, and message are required to contact the seller.",
      };
    }
    if (
      input.type === "offer" &&
      (input.offerAmount === undefined || !Number.isFinite(input.offerAmount) || input.offerAmount < 500)
    ) {
      return { ok: false, error: "Please enter a valid offer amount." };
    }

    const inquiry = await marketplaceRepo.createInquiry(input);
    if (!inquiry) {
      return { ok: false, error: "Vehicle listing could not be found." };
    }
    updateTag("inquiries");
    revalidatePath("/dashboard");
    return { ok: true, data: inquiry };
  } catch (err) {
    console.error("createInquiryAction failed:", err);
    return {
      ok: false,
      error: `Could not send inquiry: ${getErrorMessage(err)}`,
    };
  }
}

export async function updateInquiryStatusAction(
  id: string,
  status: InquiryStatus
): Promise<ActionResult<Inquiry>> {
  try {
    const updated = await marketplaceRepo.updateInquiryStatus(id, status);
    if (!updated) {
      return { ok: false, error: "Inquiry not found." };
    }
    updateTag("inquiries");
    revalidatePath("/dashboard");
    return { ok: true, data: updated };
  } catch (err) {
    console.error("updateInquiryStatusAction failed:", err);
    return {
      ok: false,
      error: `Could not update inquiry status: ${getErrorMessage(err)}`,
    };
  }
}
