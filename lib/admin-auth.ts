import { createHash, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

const COOKIE = "egg_admin";

export function isAdminPasswordConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD?.length);
}

function adminToken() {
  const pwd = process.env.ADMIN_PASSWORD;
  if (!pwd) return null;
  return createHash("sha256").update(`egg-admin:${pwd}`).digest("hex");
}

export async function isAdminSession() {
  const token = adminToken();
  if (!token) return false;
  const jar = await cookies();
  const got = jar.get(COOKIE)?.value ?? "";
  if (got.length !== token.length) return false;
  try {
    return timingSafeEqual(Buffer.from(got), Buffer.from(token));
  } catch {
    return false;
  }
}

export async function setAdminSession() {
  const token = adminToken();
  if (!token) throw new Error("ADMIN_PASSWORD is not configured");
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearAdminSession() {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export function verifyAdminPassword(password: string) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  const a = Buffer.from(password);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  try {
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}