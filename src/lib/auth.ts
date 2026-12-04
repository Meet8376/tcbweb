/**
 * Admin session: a shared passcode (ADMIN_PASSWORD env var) exchanged for a signed,
 * httpOnly cookie. The signing key is derived from the passcode, so changing the
 * passcode logs everyone out.
 *
 * Local development without ADMIN_PASSWORD uses the dev passcode documented in
 * .env.example. Production without ADMIN_PASSWORD keeps the admin panel locked.
 */

import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";

const COOKIE = "tcb_admin";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days
const DEV_PASSCODE = "tcb-dev-admin";

function passcode(): string | null {
  const p = process.env.ADMIN_PASSWORD?.trim();
  if (p) return p;
  return process.env.NODE_ENV === "production" ? null : DEV_PASSCODE;
}

export const adminConfigured = () => passcode() !== null;

const sha = (s: string) => createHash("sha256").update(s).digest();
const sign = (payload: string, pass: string) =>
  createHmac("sha256", sha(`tcb-admin-session:${pass}`)).update(payload).digest("hex");

function safeEqual(a: Buffer, b: Buffer) {
  return a.length === b.length && timingSafeEqual(a, b);
}

export function passcodeMatches(input: string): boolean {
  const pass = passcode();
  if (!pass) return false;
  return safeEqual(sha(input), sha(pass));
}

export async function startSession() {
  const pass = passcode();
  if (!pass) throw new Error("Admin is not configured.");
  const exp = String(Date.now() + MAX_AGE * 1000);
  (await cookies()).set(COOKIE, `${exp}.${sign(exp, pass)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export function verifyToken(token: string | undefined): boolean {
  const pass = passcode();
  if (!pass || !token) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return safeEqual(Buffer.from(sig), Buffer.from(sign(exp, pass)));
}

export async function isAdmin(): Promise<boolean> {
  const token = (await cookies()).get(COOKIE)?.value;
  await connection(); // expiry check reads the clock, so this must run per request
  return verifyToken(token);
}

export async function requireAdmin() {
  if (!(await isAdmin())) throw new Error("Your admin session has expired. Please log in again.");
}
