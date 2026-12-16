import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getStoredAdminPassword } from "./admin-password-store";
import { ADMIN_COOKIE_NAME, getAdminPassword } from "./site-config";

const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days
export const DEFAULT_ADMIN_PASSWORD = "admin123";

function getSecret(): string {
  // Derive a stable secret. For production, set ADMIN_SESSION_SECRET.
  return (
    process.env.ADMIN_SESSION_SECRET ||
    process.env.ADMIN_PASSWORD ||
    "apexlane-admin-session-secret"
  );
}

function sign(payload: string): string {
  return crypto.createHmac("sha256", getSecret()).update(payload).digest("hex");
}

export function createAdminSessionToken(): string {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = `admin:${exp}`;
  const sig = sign(payload);
  return `${payload}.${sig}`;
}

export function verifyAdminSessionToken(token: string | undefined | null): boolean {
  if (!token) return false;
  const lastDot = token.lastIndexOf(".");
  if (lastDot <= 0) return false;
  const payload = token.slice(0, lastDot);
  const sig = token.slice(lastDot + 1);
  const [role, expStr] = payload.split(":");
  if (role !== "admin" || !expStr || !sig) return false;
  const expected = sign(payload);
  try {
    const a = Buffer.from(sig, "hex");
    const b = Buffer.from(expected, "hex");
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  } catch {
    return false;
  }
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false;
  return true;
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(token);
}

export async function requireAdmin(): Promise<void> {
  const ok = await isAdminAuthenticated();
  if (!ok) {
    throw new Error("Unauthorized: admin access required.");
  }
}

// Returns the effective admin password.
// Priority: stored password (changed via admin page) > ADMIN_PASSWORD env > default "admin123"
export async function getEffectiveAdminPassword(): Promise<string> {
  const stored = await getStoredAdminPassword();
  if (stored && stored.length > 0) return stored;
  const env = getAdminPassword();
  if (env && env.length > 0) return env;
  return DEFAULT_ADMIN_PASSWORD;
}

export async function verifyAdminPassword(password: string): Promise<boolean> {
  const configured = await getEffectiveAdminPassword();
  try {
    const a = Buffer.from(password);
    const b = Buffer.from(configured);
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch {
    return password === configured;
  }
}
