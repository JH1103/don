import { NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME } from "@/lib/site-config";

export async function POST(request: Request) {
  const res = NextResponse.redirect(new URL("/", request.url), 303);
  res.cookies.delete(ADMIN_COOKIE_NAME);
  return res;
}
