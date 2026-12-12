import { NextResponse, type NextRequest } from "next/server";
import { authenticate, setSessionCookie } from "@/lib/auth";
import { jsonError, rateLimit, resetRateLimit } from "@/lib/admin-api";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit("login:" + ip)) {
    return jsonError("Demasiados intentos. Espera unos minutos e intenta de nuevo.", 429);
  }
  let body: { email?: unknown; password?: unknown };
  try {
    body = await req.json();
  } catch {
    return jsonError("Solicitud inválida");
  }
  const email = typeof body.email === "string" ? body.email : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!email || !password || password.length > 200) {
    return jsonError("Ingresa tu correo y contraseña.");
  }
  try {
    const result = await authenticate(email, password);
    if (!result.ok) return jsonError(result.error, result.status);
    await setSessionCookie(result.token);
    resetRateLimit("login:" + ip);
    return NextResponse.json({ ok: true, user: result.user });
  } catch (err) {
    console.error("[login]", err);
    return jsonError("No se pudo iniciar sesión. Intenta de nuevo.", 500);
  }
}
