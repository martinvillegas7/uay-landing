import { NextResponse, type NextRequest } from "next/server";
import { getDb } from "@/lib/db";
import { ensureDatabaseReady } from "@/lib/db/bootstrap";
import { siteContent } from "@/lib/db/schema";
import { jsonError, requireAdminApi } from "@/lib/admin-api";
import { contentSchemas, firstZodError } from "@/lib/validation";
import { revalidateStorefront } from "@/lib/admin-mutations";

export const dynamic = "force-dynamic";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ key: string }> }) {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;
  const { key } = await params;
  if (!(key in contentSchemas)) return jsonError("Sección desconocida", 404);
  const schema = contentSchemas[key as keyof typeof contentSchemas];

  const db = getDb();
  if (!db) return jsonError("La base de datos no está conectada.", 503);
  await ensureDatabaseReady();

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return jsonError(firstZodError(parsed.error));

  const now = new Date();
  await db
    .insert(siteContent)
    .values({ key, value: parsed.data, updatedAt: now })
    .onConflictDoUpdate({ target: siteContent.key, set: { value: parsed.data, updatedAt: now } });

  revalidateStorefront();
  return NextResponse.json({ ok: true, value: parsed.data });
}
