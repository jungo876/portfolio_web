import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";

const COOKIE_NAME = "pf_admin";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export function isAdminConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD);
}

function getKey() {
  // Changing ADMIN_PASSWORD (or AUTH_SECRET) signs everyone out.
  const secret = process.env.AUTH_SECRET || process.env.ADMIN_PASSWORD;
  if (!secret) return null;
  return new TextEncoder().encode(`portfolio-admin:${secret}`);
}

const sha256 = (value: string) => createHash("sha256").update(value).digest();

export function verifyPassword(input: string) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  return timingSafeEqual(sha256(input), sha256(expected));
}

export async function createSession() {
  const key = getKey();
  if (!key) throw new Error("ADMIN_PASSWORD is not set");
  const token = await new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(key);

  (await cookies()).set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE_NAME);
}

/** Reads the session cookie. Must be called at request time (inside <Suspense> in pages). */
export async function isAdmin() {
  // Read the cookie first so callers are always rendered at request time.
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  const key = getKey();
  if (!key || !token) return false;
  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
    return payload.role === "admin";
  } catch {
    return false;
  }
}
