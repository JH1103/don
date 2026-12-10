import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { marketplaceRepo } from "@/lib/storage";
import type { CreateInquiryInput } from "@/lib/types";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const carId = searchParams.get("carId") ?? undefined;
  const inquiries = await marketplaceRepo.getInquiries(carId);
  return NextResponse.json({ inquiries });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CreateInquiryInput;
    if (!body?.carId || !body?.buyerName || !body?.buyerEmail || !body?.message) {
      return NextResponse.json(
        { error: "Missing required inquiry fields" },
        { status: 400 }
      );
    }
    const created = await marketplaceRepo.createInquiry(body);
    if (!created) {
      return NextResponse.json({ error: "Listing not found" }, { status: 404 });
    }
    revalidateTag("inquiries", "max");
    return NextResponse.json({ inquiry: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
}
