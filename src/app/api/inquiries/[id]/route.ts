import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { marketplaceRepo } from "@/lib/storage";
import type { InquiryStatus } from "@/lib/types";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  try {
    const body = (await request.json()) as { status?: InquiryStatus };
    if (!body?.status) {
      return NextResponse.json(
        { error: "Missing status field" },
        { status: 400 }
      );
    }
    const updated = await marketplaceRepo.updateInquiryStatus(id, body.status);
    if (!updated) {
      return NextResponse.json({ error: "Inquiry not found" }, { status: 404 });
    }
    revalidateTag("inquiries", "max");
    return NextResponse.json({ inquiry: updated });
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
}
