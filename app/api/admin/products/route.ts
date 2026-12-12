import { NextResponse, type NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { ensureDatabaseReady } from "@/lib/db/bootstrap";
import { products, stockMovements } from "@/lib/db/schema";
import { jsonError, requireAdminApi } from "@/lib/admin-api";
import { productInputSchema, firstZodError } from "@/lib/validation";
import { revalidateStorefront } from "@/lib/admin-mutations";
import { slugify } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;
  const db = getDb();
  if (!db) return jsonError("La base de datos no está conectada.", 503);
  await ensureDatabaseReady();

  const parsed = productInputSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return jsonError(firstZodError(parsed.error));
  const input = parsed.data;

  let slug = slugify(input.slug || input.shortName || input.name) || "producto";
  const clash = await db.select({ id: products.id }).from(products).where(eq(products.slug, slug)).limit(1);
  if (clash.length > 0) slug = `${slug}-${crypto.randomUUID().slice(0, 4)}`;
  const id = `${slug.slice(0, 40)}-${crypto.randomUUID().slice(0, 6)}`;

  const images = input.images;
  const [created] = await db
    .insert(products)
    .values({
      ...input,
      id,
      slug,
      image: images[0] ?? "/images/logo-dark.png",
      images,
    })
    .returning();

  if (created.stock > 0) {
    await db.insert(stockMovements).values({
      productId: id,
      delta: created.stock,
      previousStock: 0,
      newStock: created.stock,
      reason: "Inventario inicial",
    });
  }
  revalidateStorefront();
  return NextResponse.json({ ok: true, product: created });
}
