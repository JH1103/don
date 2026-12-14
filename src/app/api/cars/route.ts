import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { marketplaceRepo } from "@/lib/storage";
import type {
  BodyType,
  CarFilterParams,
  CreateListingInput,
  FuelType,
  ListingStatus,
  SellerType,
  SortOption,
  TransmissionType,
} from "@/lib/types";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const filters: CarFilterParams = {
    query: searchParams.get("query") ?? undefined,
    make: searchParams.get("make") ?? undefined,
    bodyType: (searchParams.get("bodyType") as BodyType | "all") ?? undefined,
    fuelType: (searchParams.get("fuelType") as FuelType | "all") ?? undefined,
    transmission:
      (searchParams.get("transmission") as TransmissionType | "all") ??
      undefined,
    sellerType:
      (searchParams.get("sellerType") as SellerType | "all") ?? undefined,
    status: (searchParams.get("status") as ListingStatus | "all") ?? undefined,
    minPrice: searchParams.get("minPrice")
      ? Number(searchParams.get("minPrice"))
      : undefined,
    maxPrice: searchParams.get("maxPrice")
      ? Number(searchParams.get("maxPrice"))
      : undefined,
    minYear: searchParams.get("minYear")
      ? Number(searchParams.get("minYear"))
      : undefined,
    maxMileage: searchParams.get("maxMileage")
      ? Number(searchParams.get("maxMileage"))
      : undefined,
    sort: (searchParams.get("sort") as SortOption) ?? undefined,
  };

  const listings = await marketplaceRepo.getListings(filters);
  return NextResponse.json({ listings });
}

export async function POST(request: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as CreateListingInput;
    if (!body?.make || !body?.model || !body?.sellerName || !body?.price) {
      return NextResponse.json(
        { error: "Missing required fields: make, model, sellerName, price" },
        { status: 400 }
      );
    }

    const created = await marketplaceRepo.createListing(body);
    revalidateTag("cars", "max");
    return NextResponse.json({ listing: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload" },
      { status: 400 }
    );
  }
}
