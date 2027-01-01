import "server-only";
import { cache } from "react";
import { asc, desc, eq, or } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { ensureDatabaseReady } from "@/lib/db/bootstrap";
import { products, siteContent, stockMovements } from "@/lib/db/schema";
import { DEFAULT_PRODUCTS } from "@/lib/products";
import { DEFAULT_SITE_CONTENT } from "@/lib/default-content";
import {
  mapLegacyContentImages,
  mapLegacyProductImages,
  refreshStorefrontContent,
  refreshStorefrontProducts,
} from "@/lib/legacy-storefront";
import { alignStorefrontContent, alignStorefrontProducts } from "@/lib/pricing";
import type { SiteContent, SiteContentKey, SpecPair, StoreProduct } from "@/lib/types";
import { SITE_CONTENT_KEYS } from "@/lib/types";

export { formatCOP, isSoldOut } from "@/lib/format";

function fallbackProducts(): StoreProduct[] {
  return DEFAULT_PRODUCTS.map((p) => ({ ...p, specs: p.specs.map((s) => ({ ...s })), images: [...p.images] }));
}

function asSpecs(value: unknown): SpecPair[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const label = "label" in item ? String(item.label ?? "").trim() : "";
    const text = "value" in item ? String(item.value ?? "").trim() : "";
    if (!label || !text) return [];
    return [{ label, value: text }];
  });
}

function normalize(row: typeof products.$inferSelect): StoreProduct {
  const images = Array.isArray(row.images) ? row.images.filter(Boolean) : [];
  return mapLegacyProductImages({
    ...row,
    num: row.num ?? "",
    eyebrow: row.eyebrow ?? "",
    size: row.size ?? "",
    caption: row.caption ?? "",
    imageAlt: row.imageAlt ?? "",
    whatsappMessage: row.whatsappMessage ?? "",
    whatsappContext: row.whatsappContext ?? "",
    isVisible: row.isVisible ?? true,
    isFeatured: row.isFeatured ?? true,
    specs: asSpecs(row.specs),
    images: images.length > 0 ? images : row.image ? [row.image] : [],
  });
}

async function readyDb() {
  const db = getDb();
  if (!db) return null;
  await ensureDatabaseReady();
  return db;
}

/** Every product (including hidden ones), for the admin. Throws on DB errors. */
export async function getAllProductsAdmin(): Promise<StoreProduct[]> {
  const db = await readyDb();
  if (!db) return fallbackProducts();
  const rows = await db.select().from(products).orderBy(asc(products.sortOrder), asc(products.createdAt));
  return rows.map(normalize);
}

/** Products visible in the storefront. Never throws. */
export const getProducts = cache(async (): Promise<StoreProduct[]> => {
  try {
    const all = await getAllProductsAdmin();
    return all.filter((p) => p.isVisible);
  } catch (err) {
    console.error("[store-data] getProducts fallback:", err);
    return fallbackProducts().filter((p) => p.isVisible);
  }
});

/** One product by id or slug (storefront: only visible ones unless includeHidden). */
export const getProductByIdOrSlug = cache(async (idOrSlug: string, includeHidden = false): Promise<StoreProduct | null> => {
  try {
    const db = await readyDb();
    if (db) {
      const rows = await db
        .select()
        .from(products)
        .where(or(eq(products.id, idOrSlug), eq(products.slug, idOrSlug)))
        .limit(1);
      const p = rows[0] ? normalize(rows[0]) : null;
      if (!p) return null;
      return includeHidden || p.isVisible ? p : null;
    }
  } catch (err) {
    console.error("[store-data] getProductByIdOrSlug fallback:", err);
  }
  const p = fallbackProducts().find((x) => x.id === idOrSlug || x.slug === idOrSlug);
  if (!p) return null;
  return includeHidden || p.isVisible ? p : null;
});

function mergeContent<K extends SiteContentKey>(key: K, value: unknown): SiteContent[K] {
  const def = DEFAULT_SITE_CONTENT[key];
  if (!value || typeof value !== "object" || Array.isArray(value)) return def;
  return { ...def, ...(value as object) } as SiteContent[K];
}

/** Catálogo y copys de la tienda pública, con precios, envío, fotos y textos alineados. No escribe en la base. */
export const getStorefrontData = cache(async (): Promise<{ products: StoreProduct[]; content: SiteContent }> => {
  const [products, content] = await Promise.all([getProducts(), getSiteContent()]);
  const refreshedProducts = refreshStorefrontProducts(products);
  const alignedProducts = alignStorefrontProducts(refreshedProducts);
  return {
    products: alignedProducts,
    content: alignStorefrontContent(refreshStorefrontContent(content), alignedProducts),
  };
});

/** All site copy, merged over defaults. Never throws. */
export const getSiteContent = cache(async (): Promise<SiteContent> => {
  try {
    const db = await readyDb();
    if (!db) return DEFAULT_SITE_CONTENT;
    const rows = await db.select().from(siteContent);
    const map = new Map(rows.map((r) => [r.key, r.value]));
    const result = {} as Record<SiteContentKey, unknown>;
    for (const key of SITE_CONTENT_KEYS) {
      result[key] = mergeContent(key, map.get(key));
    }
    return mapLegacyContentImages(result as unknown as SiteContent);
  } catch (err) {
    console.error("[store-data] getSiteContent fallback:", err);
    return DEFAULT_SITE_CONTENT;
  }
});

export interface StockMovementView {
  id: number;
  productId: string;
  productName: string;
  delta: number;
  previousStock: number;
  newStock: number;
  reason: string;
  createdAt: Date;
}

export async function getRecentStockMovements(limit = 15): Promise<StockMovementView[]> {
  const db = await readyDb();
  if (!db) return [];
  const rows = await db
    .select({
      id: stockMovements.id,
      productId: stockMovements.productId,
      productName: products.shortName,
      delta: stockMovements.delta,
      previousStock: stockMovements.previousStock,
      newStock: stockMovements.newStock,
      reason: stockMovements.reason,
      createdAt: stockMovements.createdAt,
    })
    .from(stockMovements)
    .innerJoin(products, eq(products.id, stockMovements.productId))
    .orderBy(desc(stockMovements.createdAt))
    .limit(limit);
  return rows;
}
