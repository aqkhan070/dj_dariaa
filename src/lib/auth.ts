import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { io } from "next/cache";
import { cookies } from "next/headers";

/** Admin credentials (hard-coded on request). */
export const ADMIN_EMAIL = "djdaria@eazisols.com";
const ADMIN_PASSWORD = "Djdaria@123";

const COOKIE = "dd_admin";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days
const SECRET = process.env.ADMIN_SECRET ?? "dd-admin::7f3c9a1e5b2d4f80a6c1e9b3d7f20a54";

const sign = (v: string) => createHmac("sha256", SECRET).update(v).digest("base64url");

const safeEq = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

export function checkCredentials(email: string, password: string) {
  return safeEq(email.trim().toLowerCase(), ADMIN_EMAIL) && safeEq(password, ADMIN_PASSWORD);
}

export async function createSession() {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  const payload = `${ADMIN_EMAIL}|${exp}`;
  (await cookies()).set(COOKIE, `${exp}.${sign(payload)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin() {
  const v = (await cookies()).get(COOKIE)?.value;
  if (!v) return false;
  const [exp, sig] = v.split(".");
  if (!exp || !sig) return false;
  await io();
  if (Number(exp) * 1000 < Date.now()) return false;
  return safeEq(sig, sign(`${ADMIN_EMAIL}|${exp}`));
}
