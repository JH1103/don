import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { marketplaceRepo } from "@/lib/storage";
import type { CarListing } from "@/lib/types";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const listing = await marketplaceRepo.getListingById(id);
  if (!listing) {
    return NextResponse.json({ error: "Listing not found" }, { status: 404 });
  }
  return NextResponse.json({ listing });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const body = (await request.json()) as Partial<
      Pick<CarListing, "status" | "price" | "featured">
    >;
    const updated = await marketplaceRepo.updateListing(id, body);
    if (!updated) {
      return NextResponse.json({ error: "Listing not found" }, { status: 404 });
    }
    revalidateTag("cars", "max");
    revalidateTag(`car-${id}`, "max");
    return NextResponse.json({ listing: updated });
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const deleted = await marketplaceRepo.deleteListing(id);
  if (!deleted) {
    return NextResponse.json({ error: "Listing not found" }, { status: 404 });
  }
  revalidateTag("cars", "max");
  revalidateTag(`car-${id}`, "max");
  return NextResponse.json({ deleted: true, id });
}