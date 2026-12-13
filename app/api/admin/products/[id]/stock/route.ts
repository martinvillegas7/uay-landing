import { NextResponse, type NextRequest } from "next/server";
import { getDb } from "@/lib/db";
import { ensureDatabaseReady } from "@/lib/db/bootstrap";
import { jsonError, requireAdminApi } from "@/lib/admin-api";
import { adjustStock, revalidateStorefront } from "@/lib/admin-mutations";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;
  const db = getDb();
  if (!db) return jsonError("La base de datos no está conectada.", 503);
  await ensureDatabaseReady();
  const { id } = await params;

  const body = (await req.json().catch(() => null)) as { delta?: unknown; set?: unknown; reason?: unknown } | null;
  const reason = typeof body?.reason === "string" ? body.reason : "";
  const delta = typeof body?.delta === "number" && Number.isInteger(body.delta) ? body.delta : undefined;
  const set = typeof body?.set === "number" && Number.isInteger(body.set) ? body.set : undefined;
  if (delta === undefined && set === undefined) return jsonError("Indica la cantidad a ajustar.");
  if ((delta !== undefined && Math.abs(delta) > 100000) || (set !== undefined && (set < 0 || set > 1000000))) {
    return jsonError("Cantidad fuera de rango.");
  }

  const result = await adjustStock(db, id, {
    delta,
    set,
    reason: reason || (set !== undefined ? "Conteo de inventario" : delta! > 0 ? "Entrada de inventario" : "Venta / salida"),
  });
  if (!result) return jsonError("Producto no encontrado", 404);
  revalidateStorefront();
  return NextResponse.json({ ok: true, ...result });
}
