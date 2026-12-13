import { NextResponse, type NextRequest } from "next/server";
import { changePassword, setSessionCookie } from "@/lib/auth";
import { jsonError, requireAdminApi } from "@/lib/admin-api";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;
  let body: { currentPassword?: unknown; newPassword?: unknown };
  try {
    body = await req.json();
  } catch {
    return jsonError("Solicitud inválida");
  }
  const current = typeof body.currentPassword === "string" ? body.currentPassword : "";
  const next = typeof body.newPassword === "string" ? body.newPassword : "";
  if (next.length > 200) return jsonError("Contraseña demasiado larga");
  const result = await changePassword(auth.session.id, current, next);
  if (!result.ok) return jsonError(result.error, result.status);
  await setSessionCookie(result.token);
  return NextResponse.json({ ok: true });
}
