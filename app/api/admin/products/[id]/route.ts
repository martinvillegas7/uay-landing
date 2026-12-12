import { NextResponse, type NextRequest } from "next/server";
import { and, eq, ne } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { ensureDatabaseReady } from "@/lib/db/bootstrap";
import { products } from "@/lib/db/schema";
import { jsonError, requireAdminApi } from "@/lib/admin-api";
import { productInputSchema, firstZodError } from "@/lib/validation";
import { adjustStock, deleteBlobImages, revalidateStorefront } from "@/lib/admin-mutations";
import { slugify } from "@/lib/format";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

async function setup() {
  const auth = await requireAdminApi();
  if (auth.response) return { response: auth.response };
  const db = getDb();
  if (!db) return { response: jsonError("La base de datos no está conectada.", 503) };
  await ensureDatabaseReady();
  return { db };
}

/** Full update from the product form. */
export async function PUT(req: NextRequest, { params }: Ctx) {
  const s = await setup();
  if (!s.db) return s.response;
  const db = s.db;
  const { id } = await params;

  const existing = (await db.select().from(products).where(eq(products.id, id)).limit(1))[0];
  if (!existing) return jsonError("Producto no encontrado", 404);

  const parsed = productInputSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return jsonError(firstZodError(parsed.error));
  const { stock, slug: slugInput, ...rest } = parsed.data;

  let slug = slugInput ? slugify(slugInput) : existing.slug;
  if (!slug) slug = existing.slug;
  if (slug !== existing.slug) {
    const clash = await db
      .select({ id: products.id })
      .from(products)
      .where(and(eq(products.slug, slug), ne(products.id, id)))
      .limit(1);
    if (clash.length > 0) return jsonError("Ya existe otro producto con ese slug.");
  }

  const images = rest.images;
  await db
    .update(products)
    .set({
      ...rest,
      slug,
      image: images[0] ?? existing.image,
      images,
      updatedAt: new Date(),
    })
    .where(eq(products.id, id));

  if (stock !== existing.stock) {
    await adjustStock(db, id, { set: stock, reason: "Edición desde el formulario" });
  }

  // Photos removed from the gallery are deleted from Blob (only Blob-hosted ones).
  const before = new Set(Array.isArray(existing.images) ? existing.images : []);
  before.add(existing.image);
  const after = new Set(images);
  const removed = [...before].filter((u) => !after.has(u));
  await deleteBlobImages(removed);

  revalidateStorefront();
  const updated = (await db.select().from(products).where(eq(products.id, id)).limit(1))[0];
  return NextResponse.json({ ok: true, product: updated });
}

/** Partial quick update (availability / featured). */
export async function PATCH(req: NextRequest, { params }: Ctx) {
  const s = await setup();
  if (!s.db) return s.response;
  const { id } = await params;
  const body = (await req.json().catch(() => null)) as { isAvailable?: unknown; isFeatured?: unknown; isVisible?: unknown } | null;
  const patch: { isAvailable?: boolean; isFeatured?: boolean; isVisible?: boolean; updatedAt: Date } = { updatedAt: new Date() };
  if (typeof body?.isAvailable === "boolean") patch.isAvailable = body.isAvailable;
  if (typeof body?.isFeatured === "boolean") patch.isFeatured = body.isFeatured;
  if (typeof body?.isVisible === "boolean") patch.isVisible = body.isVisible;
  if (patch.isAvailable === undefined && patch.isFeatured === undefined && patch.isVisible === undefined) return jsonError("Nada que actualizar");
  const updated = await s.db.update(products).set(patch).where(eq(products.id, id)).returning();
  if (updated.length === 0) return jsonError("Producto no encontrado", 404);
  revalidateStorefront();
  return NextResponse.json({ ok: true, product: updated[0] });
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const s = await setup();
  if (!s.db) return s.response;
  const { id } = await params;
  const deleted = await s.db.delete(products).where(eq(products.id, id)).returning();
  if (deleted.length === 0) return jsonError("Producto no encontrado", 404);
  const p = deleted[0];
  await deleteBlobImages([p.image, ...(Array.isArray(p.images) ? p.images : [])]);
  revalidateStorefront();
  return NextResponse.json({ ok: true });
}
