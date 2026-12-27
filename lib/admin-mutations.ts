import "server-only";
import { revalidatePath } from "next/cache";
import { sql } from "drizzle-orm";
import { del } from "@vercel/blob";
import type { Database } from "@/lib/db";
import { isBlobUrl } from "@/lib/format";

export function revalidateStorefront() {
  revalidatePath("/", "layout");
  revalidatePath("/llms.txt");
  revalidatePath("/sitemap.xml");
}

/**
 * Atomically adjusts stock (delta) or sets it (absolute), clamped at 0, and
 * logs the movement in the same SQL statement.
 */
export async function adjustStock(
  db: Database,
  productId: string,
  opts: { delta?: number; set?: number; reason: string }
): Promise<{ previousStock: number; newStock: number } | null> {
  const reason = opts.reason.trim().slice(0, 200) || "Ajuste manual";
  const newExpr =
    opts.set !== undefined
      ? sql`GREATEST(${Math.trunc(opts.set)}::int, 0)`
      : sql`GREATEST(old.stock + ${Math.trunc(opts.delta ?? 0)}::int, 0)`;

  const res = await db.execute<{ previous_stock: number; new_stock: number }>(sql`
    WITH old AS (
      SELECT id, stock FROM products WHERE id = ${productId} FOR UPDATE
    ), upd AS (
      UPDATE products p
         SET stock = ${newExpr}, updated_at = now()
        FROM old
       WHERE p.id = old.id
   RETURNING old.stock AS previous_stock, p.stock AS new_stock
    ), mv AS (
      INSERT INTO stock_movements (product_id, delta, previous_stock, new_stock, reason)
      SELECT ${productId}, new_stock - previous_stock, previous_stock, new_stock, ${reason}
        FROM upd
       WHERE new_stock <> previous_stock
    )
    SELECT previous_stock, new_stock FROM upd
  `);
  const row = res.rows?.[0];
  if (!row) return null;
  return { previousStock: Number(row.previous_stock), newStock: Number(row.new_stock) };
}

/**
 * Deletes Vercel Blob files ONLY for URLs that are actually hosted on our
 * public Blob store. Called exclusively on explicit user deletions.
 */
export async function deleteBlobImages(urls: string[]) {
  const targets = Array.from(new Set(urls.filter(isBlobUrl)));
  if (targets.length === 0 || !process.env.BLOB_READ_WRITE_TOKEN) return;
  try {
    await del(targets);
  } catch (err) {
    console.error("[blob] delete failed:", err);
  }
}
