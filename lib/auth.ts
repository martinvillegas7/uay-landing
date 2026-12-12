import "server-only";
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { count, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { ensureDatabaseReady } from "@/lib/db/bootstrap";
import { adminUsers } from "@/lib/db/schema";

export const SESSION_COOKIE = "uay_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 días

/* ---------------- Password hashing (scrypt) ---------------- */

const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const KEY_LEN = 64;

export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, KEY_LEN, { N: SCRYPT_N, r: SCRYPT_R, p: SCRYPT_P });
  return `scrypt$${SCRYPT_N}$${SCRYPT_R}$${SCRYPT_P}$${salt.toString("base64")}$${hash.toString("base64")}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  try {
    const [alg, n, r, p, saltB64, hashB64] = stored.split("$");
    if (alg !== "scrypt") return false;
    const expected = Buffer.from(hashB64, "base64");
    const actual = scryptSync(password, Buffer.from(saltB64, "base64"), expected.length, {
      N: Number(n),
      r: Number(r),
      p: Number(p),
    });
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

function safeEqualStrings(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ba.length !== bb.length) {
    // Compare against itself to keep timing similar, then fail.
    timingSafeEqual(ba, ba);
    return false;
  }
  return timingSafeEqual(ba, bb);
}

/* ---------------- Session signing (HMAC-SHA256) ---------------- */

export class AuthConfigError extends Error {}

function getSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (secret && secret.length >= 32) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new AuthConfigError(
      "ADMIN_SESSION_SECRET no está configurado (mínimo 32 caracteres)."
    );
  }
  return "dev-only-insecure-secret-change-me-dev-only-insecure";
}

interface SessionPayload {
  uid: number;
  email: string;
  pv: string; // password version fingerprint: invalida sesiones al cambiar la clave
  exp: number;
}

function b64url(input: Buffer | string): string {
  return Buffer.from(input).toString("base64url");
}

function sign(data: string, secret: string): string {
  return createHmac("sha256", secret).update(data).digest("base64url");
}

function passwordFingerprint(passwordHash: string, secret: string): string {
  return createHmac("sha256", secret).update("pv:" + passwordHash).digest("base64url").slice(0, 16);
}

export function createSessionToken(user: { id: number; email: string; passwordHash: string }): string {
  const secret = getSecret();
  const payload: SessionPayload = {
    uid: user.id,
    email: user.email,
    pv: passwordFingerprint(user.passwordHash, secret),
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const body = b64url(JSON.stringify(payload));
  return `${body}.${sign(body, secret)}`;
}

function readSessionToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  let secret: string;
  try {
    secret = getSecret();
  } catch {
    return null;
  }
  if (!safeEqualStrings(sig, sign(body, secret))) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as SessionPayload;
    if (typeof payload.exp !== "number" || payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

export async function setSessionCookie(token: string) {
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export interface AdminSession {
  id: number;
  email: string;
  name: string;
  role: string;
}

/** Verifies the cookie signature and that the user still exists with the same password. */
export async function getAdminSession(): Promise<AdminSession | null> {
  const store = await cookies();
  const payload = readSessionToken(store.get(SESSION_COOKIE)?.value);
  if (!payload) return null;
  const db = getDb();
  if (!db) return null;
  try {
    await ensureDatabaseReady();
    const rows = await db.select().from(adminUsers).where(eq(adminUsers.id, payload.uid)).limit(1);
    const user = rows[0];
    if (!user) return null;
    if (passwordFingerprint(user.passwordHash, getSecret()) !== payload.pv) return null;
    return { id: user.id, email: user.email, name: user.name, role: user.role };
  } catch (err) {
    console.error("[auth] session check failed:", err);
    return null;
  }
}

/** For server pages: redirects to /admin/login when there is no valid session. */
export async function requireAdminPage(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return session;
}

/* ---------------- Login ---------------- */

export type LoginResult =
  | { ok: true; token: string; user: AdminSession }
  | { ok: false; status: number; error: string };

export async function authenticate(emailRaw: string, password: string): Promise<LoginResult> {
  const email = emailRaw.trim().toLowerCase();
  const db = getDb();
  if (!db) {
    return { ok: false, status: 503, error: "La base de datos aún no está conectada." };
  }
  try {
    getSecret();
  } catch (err) {
    return { ok: false, status: 500, error: (err as Error).message };
  }
  await ensureDatabaseReady();

  const existing = await db.select().from(adminUsers).where(eq(adminUsers.email, email)).limit(1);
  let user = existing[0];

  if (!user) {
    // Bootstrap: si no hay administradores, aceptar ADMIN_EMAIL + ADMIN_PASSWORD y crear el usuario.
    const [{ total }] = await db.select({ total: count() }).from(adminUsers);
    const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const envPassword = process.env.ADMIN_PASSWORD;
    if (
      Number(total) === 0 &&
      envEmail &&
      envPassword &&
      safeEqualStrings(email, envEmail) &&
      safeEqualStrings(password, envPassword)
    ) {
      const inserted = await db
        .insert(adminUsers)
        .values({ email, name: "Administrador", passwordHash: hashPassword(password), role: "owner" })
        .onConflictDoNothing()
        .returning();
      user = inserted[0] ?? (await db.select().from(adminUsers).where(eq(adminUsers.email, email)).limit(1))[0];
    }
    if (!user) {
      verifyPassword(password, "scrypt$16384$8$1$AAAAAAAAAAAAAAAAAAAAAA==$" + "A".repeat(88)); // timing
      return { ok: false, status: 401, error: "Correo o contraseña incorrectos." };
    }
  } else if (!verifyPassword(password, user.passwordHash)) {
    return { ok: false, status: 401, error: "Correo o contraseña incorrectos." };
  }

  const token = createSessionToken(user);
  return {
    ok: true,
    token,
    user: { id: user.id, email: user.email, name: user.name, role: user.role },
  };
}

export async function changePassword(
  userId: number,
  currentPassword: string,
  newPassword: string
): Promise<{ ok: true; token: string } | { ok: false; status: number; error: string }> {
  const db = getDb();
  if (!db) return { ok: false, status: 503, error: "La base de datos no está conectada." };
  const rows = await db.select().from(adminUsers).where(eq(adminUsers.id, userId)).limit(1);
  const user = rows[0];
  if (!user || !verifyPassword(currentPassword, user.passwordHash)) {
    return { ok: false, status: 400, error: "La contraseña actual no es correcta." };
  }
  if (newPassword.length < 10) {
    return { ok: false, status: 400, error: "La nueva contraseña debe tener al menos 10 caracteres." };
  }
  const passwordHash = hashPassword(newPassword);
  await db.update(adminUsers).set({ passwordHash }).where(eq(adminUsers.id, userId));
  return { ok: true, token: createSessionToken({ ...user, passwordHash }) };
}
