import "server-only";
import { NextResponse } from "next/server";
import { getAdminSession, type AdminSession } from "@/lib/auth";

export function jsonError(error: string, status = 400) {
  return NextResponse.json({ ok: false, error }, { status });
}

/** Use at the top of every /api/admin/* handler (except login). */
export async function requireAdminApi(): Promise<
  { session: AdminSession; response?: undefined } | { session?: undefined; response: NextResponse }
> {
  const session = await getAdminSession();
  if (!session) return { response: jsonError("No autorizado", 401) };
  return { session };
}

/** Very small in-memory limiter (best effort per server instance). */
const attempts = new Map<string, { count: number; resetAt: number }>();
export function rateLimit(key: string, max = 8, windowMs = 10 * 60 * 1000): boolean {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || entry.resetAt < now) {
    attempts.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  entry.count += 1;
  return entry.count <= max;
}
export function resetRateLimit(key: string) {
  attempts.delete(key);
}
