import "server-only";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { getDb } from "./db";

export const SESSION_COOKIE = "md_admin";
const SESSION_TTL = 60 * 60 * 8; // 8 hours

function settingGet(key: string): string | undefined {
  const row = getDb().prepare("SELECT value FROM settings WHERE key = ?").get(key) as
    | { value: string }
    | undefined;
  return row?.value;
}

function settingSet(key: string, value: string): void {
  getDb()
    .prepare(
      `INSERT INTO settings (key, value) VALUES (?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value`
    )
    .run(key, value);
}

/** Secret used to sign admin sessions. Prefer env, else a persisted random one. */
function getSecret(): Uint8Array {
  const fromEnv = process.env.SESSION_SECRET;
  if (fromEnv && fromEnv.length >= 16) return new TextEncoder().encode(fromEnv);
  let stored = settingGet("auth_secret");
  if (!stored) {
    stored = crypto.randomBytes(48).toString("hex");
    settingSet("auth_secret", stored);
  }
  return new TextEncoder().encode(stored);
}

/** The bcrypt hash of the admin password. Seeded on first run. */
export function getAdminHash(): string | undefined {
  return settingGet("admin_hash");
}

export function setAdminPassword(plain: string): void {
  const hash = bcrypt.hashSync(plain, 12);
  settingSet("admin_hash", hash);
}

export function ensureAdminSeed(): void {
  if (getAdminHash()) return;

  const fromEnv = process.env.ADMIN_PASSWORD;
  if (fromEnv && fromEnv.length >= 8) {
    setAdminPassword(fromEnv);
    return;
  }

  // No password supplied. Never fall back to a known/default credential —
  // generate a strong random one and surface it once to the operator.
  const generated = crypto.randomBytes(12).toString("base64url");
  setAdminPassword(generated);
  try {
    const file = path.join(process.cwd(), "data", "INITIAL_ADMIN_PASSWORD.txt");
    fs.writeFileSync(file, generated + "\n", { mode: 0o600 });
  } catch {
    /* best effort */
  }
  // eslint-disable-next-line no-console
  console.warn(
    `\n[Mr. Dapper] ADMIN_PASSWORD was not set. A random admin password has been generated:\n` +
      `    ${generated}\n` +
      `It is saved to data/INITIAL_ADMIN_PASSWORD.txt. Sign in at /admin, change it under ` +
      `Settings, then delete that file.\n`
  );
}

export function verifyPassword(plain: string): boolean {
  const hash = getAdminHash();
  if (!hash) return false;
  try {
    return bcrypt.compareSync(plain, hash);
  } catch {
    return false;
  }
}

export async function createSessionToken(): Promise<string> {
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL}s`)
    .sign(getSecret());
}

export async function verifySessionToken(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, getSecret());
    return payload.role === "admin";
  } catch {
    return false;
  }
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: SESSION_TTL,
};
