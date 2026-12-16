import { NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME } from "@/lib/site-config";

function getOrigin(request: Request): string {
  const proto = request.headers.get("x-forwarded-proto") ?? "https";
  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (host) return `${proto}://${host}`;
  return new URL(request.url).origin;
}

export async function POST(request: Request) {
  const origin = getOrigin(request);
  const res = NextResponse.redirect(new URL("/", origin), 303);
  res.cookies.delete(ADMIN_COOKIE_NAME);
  return res;
}
