import { NextResponse } from "next/server";
import {
  createAdminSessionToken,
  verifyAdminPassword,
} from "@/lib/admin-auth";
import { ADMIN_COOKIE_NAME } from "@/lib/site-config";

function isSecureRequest(request: Request): boolean {
  const proto = request.headers.get("x-forwarded-proto");
  if (proto === "https") return true;
  if (proto === "http") return false;
  const host = (request.headers.get("host") ?? "").toLowerCase();
  if (host.startsWith("localhost") || host.startsWith("127.0.0.1")) return false;
  return process.env.NODE_ENV === "production";
}

export async function POST(request: Request) {
  const form = await request.formData();
  const password = String(form.get("password") ?? "");
  const nextPathRaw = String(form.get("next") ?? "/dashboard");
  const nextPath = nextPathRaw.startsWith("/") ? nextPathRaw : "/dashboard";

  const valid = await verifyAdminPassword(password);
  if (!valid) {
    const url = new URL("/admin/login", request.url);
    url.searchParams.set("error", "1");
    url.searchParams.set("next", nextPath);
    return NextResponse.redirect(url, 303);
  }

  const token = createAdminSessionToken();
  const dest = new URL(nextPath, request.url);
  const res = NextResponse.redirect(dest, 303);
  res.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureRequest(request),
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}
