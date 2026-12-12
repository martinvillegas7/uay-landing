import "server-only";
import { and, asc, desc, eq, gte, ilike, inArray, lt, or, sql, type SQL } from "drizzle-orm";
import { getDb, type Database } from "@/lib/db";
import { ensureDatabaseReady } from "@/lib/db/bootstrap";
import { products, purchaseItems, purchases, saleItems, sales } from "@/lib/db/schema";
import { adjustStock, deleteBlobImages } from "@/lib/admin-mutations";
import {
  EMPTY_PURCHASES_SUMMARY,
  EMPTY_SALES_SUMMARY,
  PAYMENT_METHODS,
  SALE_STATUSES,
  todayBogota,
  type ProductOption,
  type PurchaseStatus,
  type PurchaseView,
  type PurchasesSummary,
  type SaleStatus,
  type SaleView,
  type SalesSummary,
} from "@/lib/commerce";
import type { PurchaseInput, PurchasePatch, SaleInput, SalePatch } from "@/lib/commerce-validation";

type Result<T> = { ok: true; value: T } | { ok: false; status: number; error: string };

async function readyDb(): Promise<Database | null> {
  const db = getDb();
  if (!db) return null;
  await ensureDatabaseReady();
  return db;
}

/** Colombia is UTC-5 all year (no DST). */
function dayStart(day: string): Date {
  return new Date(day + "T00:00:00-05:00");
}
function nextDayStart(day: string): Date {
  return new Date(dayStart(day).getTime() + 24 * 60 * 60 * 1000);
}
/** A picked calendar day -> timestamp. Today keeps the current time so ordering stays natural. */
function dateFromDay(day: string | undefined): Date {
  if (!day || day === todayBogota()) return new Date();
  return new Date(day + "T12:00:00-05:00");
}
const isDay = (v: string | null | undefined): v is string => !!v && /^\d{4}-\d{2}-\d{2}$/.test(v);

function likePattern(q: string): string {
  return "%" + q.replace(/[\\%_]/g, (m) => "\\" + m) + "%";
}

function iso(d: Date | string): string {
  return new Date(d).toISOString();
}

/* ---------------- Products for the forms ---------------- */

export async function getProductOptions(): Promise<ProductOption[]> {
  const db = await readyDb();
  if (!db) return [];
  return db
    .select({
      id: products.id,
      name: products.name,
      shortName: products.shortName,
      price: products.price,
      stock: products.stock,
      lowStockThreshold: products.lowStockThreshold,
      image: products.image,
      isAvailable: products.isAvailable,
      isVisible: products.isVisible,
    })
    .from(products)
    .orderBy(asc(products.sortOrder), asc(products.createdAt));
}

async function snapshotProducts(db: Database, ids: string[]) {
  const unique = Array.from(new Set(ids));
  const rows = await db
    .select({ id: products.id, name: products.name, shortName: products.shortName })
    .from(products)
    .where(inArray(products.id, unique));
  return new Map(rows.map((r) => [r.id, (r.shortName || r.name).trim()]));
}

/* ================================================================ */
/*                              VENTAS                               */
/* ================================================================ */

export interface SalesFilters {
  status?: string | null;
  paymentMethod?: string | null;
  q?: string | null;
  from?: string | null;
  to?: string | null;
  limit?: number;
}

export async function listSales(filters: SalesFilters = {}): Promise<SaleView[]> {
  const db = await readyDb();
  if (!db) return [];
  const conds: SQL[] = [];
  if (filters.status && (SALE_STATUSES as readonly string[]).includes(filters.status)) {
    conds.push(eq(sales.status, filters.status));
  }
  if (filters.paymentMethod && (PAYMENT_METHODS as readonly string[]).includes(filters.paymentMethod)) {
    conds.push(eq(sales.paymentMethod, filters.paymentMethod));
  }
  if (isDay(filters.from)) conds.push(gte(sales.saleDate, dayStart(filters.from)));
  if (isDay(filters.to)) conds.push(lt(sales.saleDate, nextDayStart(filters.to)));
  const q = filters.q?.trim().slice(0, 80);
  if (q) {
    const p = likePattern(q);
    conds.push(
      or(
        ilike(sales.code, p),
        ilike(sales.customerName, p),
        ilike(sales.customerPhone, p),
        ilike(sales.customerCity, p),
        sql`EXISTS (SELECT 1 FROM sale_items si WHERE si.sale_id = ${sales.id} AND si.product_name ILIKE ${p})`
      ) as SQL
    );
  }
  const rows = await db
    .select()
    .from(sales)
    .where(conds.length ? and(...conds) : undefined)
    .orderBy(desc(sales.saleDate), desc(sales.id))
    .limit(Math.min(Math.max(filters.limit ?? 300, 1), 1000));
  if (rows.length === 0) return [];
  const items = await db
    .select()
    .from(saleItems)
    .where(inArray(saleItems.saleId, rows.map((r) => r.id)))
    .orderBy(asc(saleItems.id));
  const bySale = new Map<number, typeof items>();
  for (const it of items) {
    const list = bySale.get(it.saleId) ?? [];
    list.push(it);
    bySale.set(it.saleId, list);
  }
  return rows.map((r) => ({
    id: r.id,
    code: r.code,
    customerName: r.customerName,
    customerPhone: r.customerPhone,
    customerCity: r.customerCity,
    paymentMethod: r.paymentMethod,
    status: (SALE_STATUSES as readonly string[]).includes(r.status) ? (r.status as SaleStatus) : "pagada",
    subtotal: r.subtotal,
    shippingCost: r.shippingCost,
    discount: r.discount,
    total: r.total,
    notes: r.notes,
    saleDate: iso(r.saleDate),
    createdAt: iso(r.createdAt),
    items: (bySale.get(r.id) ?? []).map((i) => ({
      id: i.id,
      productId: i.productId,
      productName: i.productName,
      quantity: i.quantity,
      unitPrice: i.unitPrice,
      lineTotal: i.lineTotal,
    })),
  }));
}

async function getSaleById(db: Database, id: number): Promise<SaleView | null> {
  const rows = await db.select().from(sales).where(eq(sales.id, id)).limit(1);
  if (!rows[0]) return null;
  const items = await db.select().from(saleItems).where(eq(saleItems.saleId, id)).orderBy(asc(saleItems.id));
  const r = rows[0];
  return {
    id: r.id,
    code: r.code,
    customerName: r.customerName,
    customerPhone: r.customerPhone,
    customerCity: r.customerCity,
    paymentMethod: r.paymentMethod,
    status: r.status as SaleStatus,
    subtotal: r.subtotal,
    shippingCost: r.shippingCost,
    discount: r.discount,
    total: r.total,
    notes: r.notes,
    saleDate: iso(r.saleDate),
    createdAt: iso(r.createdAt),
    items: items.map((i) => ({
      id: i.id,
      productId: i.productId,
      productName: i.productName,
      quantity: i.quantity,
      unitPrice: i.unitPrice,
      lineTotal: i.lineTotal,
    })),
  };
}

export async function getSalesSummary(): Promise<SalesSummary> {
  const db = await readyDb();
  if (!db) return EMPTY_SALES_SUMMARY;
  const res = await db.execute<{
    month_total: string | number;
    month_count: string | number;
    month_units: string | number;
    all_total: string | number;
    active_count: string | number;
  }>(sql`
    WITH m AS (
      SELECT (date_trunc('month', now() AT TIME ZONE 'America/Bogota') AT TIME ZONE 'America/Bogota') AS start
    )
    SELECT
      COALESCE(SUM(s.total) FILTER (WHERE s.status <> 'anulada' AND s.sale_date >= m.start), 0)::bigint AS month_total,
      COUNT(*) FILTER (WHERE s.status <> 'anulada' AND s.sale_date >= m.start)::int AS month_count,
      COALESCE((
        SELECT SUM(si.quantity) FROM sale_items si JOIN sales s2 ON s2.id = si.sale_id
         WHERE s2.status <> 'anulada' AND s2.sale_date >= m.start
      ), 0)::bigint AS month_units,
      COALESCE(SUM(s.total) FILTER (WHERE s.status <> 'anulada'), 0)::bigint AS all_total,
      COUNT(*) FILTER (WHERE s.status <> 'anulada')::int AS active_count
    FROM m LEFT JOIN sales s ON true
    GROUP BY m.start
  `);
  const row = res.rows?.[0];
  if (!row) return EMPTY_SALES_SUMMARY;
  const allTotal = Number(row.all_total) || 0;
  const activeCount = Number(row.active_count) || 0;
  return {
    monthTotal: Number(row.month_total) || 0,
    monthCount: Number(row.month_count) || 0,
    monthUnits: Number(row.month_units) || 0,
    allTotal,
    activeCount,
    averageTicket: activeCount > 0 ? Math.round(allTotal / activeCount) : 0,
  };
}

function codeExpr(prefix: string) {
  // VTA-0001 ... VTA-9999, VTA-10000 (never truncated)
  return sql.raw(
    "'" + prefix + "-' || CASE WHEN length(n.id::text) >= 4 THEN n.id::text ELSE lpad(n.id::text, 4, '0') END"
  );
}

export async function createSale(input: SaleInput): Promise<Result<SaleView>> {
  const db = await readyDb();
  if (!db) return { ok: false, status: 503, error: "La base de datos no está conectada." };

  const names = await snapshotProducts(db, input.items.map((i) => i.productId));
  for (const it of input.items) {
    if (!names.has(it.productId)) {
      return { ok: false, status: 400, error: "Uno de los productos seleccionados ya no existe. Recarga la página." };
    }
  }
  const items = input.items.map((i) => ({
    product_id: i.productId,
    product_name: names.get(i.productId)!,
    quantity: i.quantity,
    unit_price: i.unitPrice,
    line_total: i.quantity * i.unitPrice,
  }));
  const subtotal = items.reduce((s, i) => s + i.line_total, 0);
  const total = Math.max(0, subtotal + input.shippingCost - input.discount);
  const saleDate = dateFromDay(input.saleDate);

  const res = await db.execute<{ id: number; code: string }>(sql`
    WITH n AS (
      SELECT nextval(pg_get_serial_sequence('sales', 'id'))::int AS id
    ), s AS (
      INSERT INTO sales (id, code, customer_name, customer_phone, customer_city, payment_method, status,
                         subtotal, shipping_cost, discount, total, notes, sale_date)
      SELECT n.id, ${codeExpr("VTA")}, ${input.customerName}, ${input.customerPhone}, ${input.customerCity},
             ${input.paymentMethod}, ${input.status}, ${subtotal}::int, ${input.shippingCost}::int,
             ${input.discount}::int, ${total}::int, ${input.notes}, ${saleDate.toISOString()}::timestamptz
        FROM n
      RETURNING id, code
    ), i AS (
      INSERT INTO sale_items (sale_id, product_id, product_name, quantity, unit_price, line_total)
      SELECT s.id, x.product_id, x.product_name, x.quantity, x.unit_price, x.line_total
        FROM s, jsonb_to_recordset(${JSON.stringify(items)}::jsonb)
             AS x(product_id text, product_name text, quantity int, unit_price int, line_total int)
    )
    SELECT id, code FROM s
  `);
  const created = res.rows?.[0];
  if (!created) return { ok: false, status: 500, error: "No se pudo registrar la venta." };

  // Descontar inventario (atómico por producto + registro en stock_movements).
  for (const it of items) {
    await adjustStock(db, it.product_id, {
      delta: -it.quantity,
      reason: "Venta " + created.code + " · " + input.customerName,
    });
  }

  const sale = await getSaleById(db, Number(created.id));
  if (!sale) return { ok: false, status: 500, error: "La venta se guardó pero no se pudo leer." };
  return { ok: true, value: sale };
}

export async function updateSale(id: number, patch: SalePatch): Promise<Result<{ sale: SaleView; stockChanged: boolean }>> {
  const db = await readyDb();
  if (!db) return { ok: false, status: 503, error: "La base de datos no está conectada." };
  const current = await getSaleById(db, id);
  if (!current) return { ok: false, status: 404, error: "Venta no encontrada" };

  const notes = patch.notes === undefined ? undefined : patch.notes?.trim() ? patch.notes.trim() : null;
  let stockChanged = false;

  if (patch.status !== undefined && patch.status !== current.status) {
    if (current.status === "anulada") {
      return { ok: false, status: 409, error: "Esta venta ya está anulada y no se puede reactivar. Regístrala de nuevo." };
    }
    if (patch.status === "anulada") {
      // Guarded update: only one request can flip it to anulada (prevents double reversal).
      const flipped = await db
        .update(sales)
        .set({ status: "anulada", ...(notes !== undefined ? { notes } : {}) })
        .where(and(eq(sales.id, id), sql`${sales.status} <> 'anulada'`))
        .returning({ id: sales.id, code: sales.code });
      if (flipped.length === 0) {
        return { ok: false, status: 409, error: "Esta venta ya estaba anulada." };
      }
      for (const it of current.items) {
        if (!it.productId) continue; // producto eliminado: nada que devolver
        await adjustStock(db, it.productId, { delta: it.quantity, reason: "Anulación venta " + current.code });
      }
      stockChanged = true;
    } else {
      const updated = await db
        .update(sales)
        .set({ status: patch.status, ...(notes !== undefined ? { notes } : {}) })
        .where(and(eq(sales.id, id), sql`${sales.status} <> 'anulada'`))
        .returning({ id: sales.id });
      if (updated.length === 0) return { ok: false, status: 409, error: "Esta venta ya está anulada." };
    }
  } else if (notes !== undefined) {
    await db.update(sales).set({ notes }).where(eq(sales.id, id));
  }

  const sale = await getSaleById(db, id);
  if (!sale) return { ok: false, status: 404, error: "Venta no encontrada" };
  return { ok: true, value: { sale, stockChanged } };
}

/* ================================================================ */
/*                         COMPRAS / RESTOCK                         */
/* ================================================================ */

export interface PurchasesFilters {
  status?: string | null;
  q?: string | null;
  from?: string | null;
  to?: string | null;
  limit?: number;
}

function toPurchaseView(
  r: typeof purchases.$inferSelect,
  items: (typeof purchaseItems.$inferSelect)[]
): PurchaseView {
  return {
    id: r.id,
    code: r.code,
    supplier: r.supplier,
    invoiceNumber: r.invoiceNumber,
    invoiceUrl: r.invoiceUrl,
    invoiceFileName: r.invoiceFileName,
    status: (r.status === "anulada" ? "anulada" : "recibida") as PurchaseStatus,
    totalCost: r.totalCost,
    totalUnits: r.totalUnits,
    notes: r.notes,
    purchaseDate: iso(r.purchaseDate),
    createdAt: iso(r.createdAt),
    items: items.map((i) => ({
      id: i.id,
      productId: i.productId,
      productName: i.productName,
      quantity: i.quantity,
      unitCost: i.unitCost,
      lineTotal: i.lineTotal,
    })),
  };
}

export async function listPurchases(filters: PurchasesFilters = {}): Promise<PurchaseView[]> {
  const db = await readyDb();
  if (!db) return [];
  const conds: SQL[] = [];
  if (filters.status === "recibida" || filters.status === "anulada") conds.push(eq(purchases.status, filters.status));
  if (isDay(filters.from)) conds.push(gte(purchases.purchaseDate, dayStart(filters.from)));
  if (isDay(filters.to)) conds.push(lt(purchases.purchaseDate, nextDayStart(filters.to)));
  const q = filters.q?.trim().slice(0, 80);
  if (q) {
    const p = likePattern(q);
    conds.push(
      or(
        ilike(purchases.code, p),
        ilike(purchases.supplier, p),
        ilike(purchases.invoiceNumber, p),
        sql`EXISTS (SELECT 1 FROM purchase_items pi WHERE pi.purchase_id = ${purchases.id} AND pi.product_name ILIKE ${p})`
      ) as SQL
    );
  }
  const rows = await db
    .select()
    .from(purchases)
    .where(conds.length ? and(...conds) : undefined)
    .orderBy(desc(purchases.purchaseDate), desc(purchases.id))
    .limit(Math.min(Math.max(filters.limit ?? 300, 1), 1000));
  if (rows.length === 0) return [];
  const items = await db
    .select()
    .from(purchaseItems)
    .where(inArray(purchaseItems.purchaseId, rows.map((r) => r.id)))
    .orderBy(asc(purchaseItems.id));
  const byPurchase = new Map<number, typeof items>();
  for (const it of items) {
    const list = byPurchase.get(it.purchaseId) ?? [];
    list.push(it);
    byPurchase.set(it.purchaseId, list);
  }
  return rows.map((r) => toPurchaseView(r, byPurchase.get(r.id) ?? []));
}

async function getPurchaseById(db: Database, id: number): Promise<PurchaseView | null> {
  const rows = await db.select().from(purchases).where(eq(purchases.id, id)).limit(1);
  if (!rows[0]) return null;
  const items = await db
    .select()
    .from(purchaseItems)
    .where(eq(purchaseItems.purchaseId, id))
    .orderBy(asc(purchaseItems.id));
  return toPurchaseView(rows[0], items);
}

export async function getPurchasesSummary(): Promise<PurchasesSummary> {
  const db = await readyDb();
  if (!db) return EMPTY_PURCHASES_SUMMARY;
  const res = await db.execute<{
    month_total: string | number;
    month_count: string | number;
    all_total: string | number;
    total_units: string | number;
    count: string | number;
  }>(sql`
    WITH m AS (
      SELECT (date_trunc('month', now() AT TIME ZONE 'America/Bogota') AT TIME ZONE 'America/Bogota') AS start
    )
    SELECT
      COALESCE(SUM(p.total_cost) FILTER (WHERE p.status <> 'anulada' AND p.purchase_date >= m.start), 0)::bigint AS month_total,
      COUNT(*) FILTER (WHERE p.status <> 'anulada' AND p.purchase_date >= m.start)::int AS month_count,
      COALESCE(SUM(p.total_cost) FILTER (WHERE p.status <> 'anulada'), 0)::bigint AS all_total,
      COALESCE(SUM(p.total_units) FILTER (WHERE p.status <> 'anulada'), 0)::bigint AS total_units,
      COUNT(*) FILTER (WHERE p.status <> 'anulada')::int AS count
    FROM m LEFT JOIN purchases p ON true
    GROUP BY m.start
  `);
  const row = res.rows?.[0];
  if (!row) return EMPTY_PURCHASES_SUMMARY;
  return {
    monthTotal: Number(row.month_total) || 0,
    monthCount: Number(row.month_count) || 0,
    allTotal: Number(row.all_total) || 0,
    totalUnits: Number(row.total_units) || 0,
    count: Number(row.count) || 0,
  };
}

export async function createPurchase(input: PurchaseInput): Promise<Result<{ purchase: PurchaseView; activated: number }>> {
  const db = await readyDb();
  if (!db) return { ok: false, status: 503, error: "La base de datos no está conectada." };

  const names = await snapshotProducts(db, input.items.map((i) => i.productId));
  for (const it of input.items) {
    if (!names.has(it.productId)) {
      return { ok: false, status: 400, error: "Uno de los productos seleccionados ya no existe. Recarga la página." };
    }
  }
  const items = input.items.map((i) => ({
    product_id: i.productId,
    product_name: names.get(i.productId)!,
    quantity: i.quantity,
    unit_cost: i.unitCost,
    line_total: i.quantity * i.unitCost,
  }));
  const totalCost = items.reduce((s, i) => s + i.line_total, 0);
  const totalUnits = items.reduce((s, i) => s + i.quantity, 0);
  const purchaseDate = dateFromDay(input.purchaseDate);

  const res = await db.execute<{ id: number; code: string }>(sql`
    WITH n AS (
      SELECT nextval(pg_get_serial_sequence('purchases', 'id'))::int AS id
    ), p AS (
      INSERT INTO purchases (id, code, supplier, invoice_number, invoice_url, invoice_file_name, status,
                             total_cost, total_units, notes, purchase_date)
      SELECT n.id, ${codeExpr("CMP")}, ${input.supplier}, ${input.invoiceNumber}, ${input.invoiceUrl},
             ${input.invoiceUrl ? input.invoiceFileName : null}, 'recibida', ${totalCost}::int, ${totalUnits}::int,
             ${input.notes}, ${purchaseDate.toISOString()}::timestamptz
        FROM n
      RETURNING id, code
    ), i AS (
      INSERT INTO purchase_items (purchase_id, product_id, product_name, quantity, unit_cost, line_total)
      SELECT p.id, x.product_id, x.product_name, x.quantity, x.unit_cost, x.line_total
        FROM p, jsonb_to_recordset(${JSON.stringify(items)}::jsonb)
             AS x(product_id text, product_name text, quantity int, unit_cost int, line_total int)
    )
    SELECT id, code FROM p
  `);
  const created = res.rows?.[0];
  if (!created) return { ok: false, status: 500, error: "No se pudo registrar la compra." };

  const reason = "Restock " + created.code + (input.invoiceNumber ? " · Factura " + input.invoiceNumber : "");
  const toActivate = new Set<string>();
  for (const it of items) {
    const r = await adjustStock(db, it.product_id, { delta: it.quantity, reason });
    if (r && input.activateAvailable && r.previousStock <= 0 && r.newStock > 0) toActivate.add(it.product_id);
  }
  if (toActivate.size > 0) {
    await db
      .update(products)
      .set({ isAvailable: true, updatedAt: new Date() })
      .where(inArray(products.id, Array.from(toActivate)));
  }

  const purchase = await getPurchaseById(db, Number(created.id));
  if (!purchase) return { ok: false, status: 500, error: "La compra se guardó pero no se pudo leer." };
  return { ok: true, value: { purchase, activated: toActivate.size } };
}

export async function updatePurchase(
  id: number,
  patch: PurchasePatch
): Promise<Result<{ purchase: PurchaseView; stockChanged: boolean }>> {
  const db = await readyDb();
  if (!db) return { ok: false, status: 503, error: "La base de datos no está conectada." };
  const current = await getPurchaseById(db, id);
  if (!current) return { ok: false, status: 404, error: "Compra no encontrada" };

  const clean = (v: string | null | undefined) => (v === undefined ? undefined : v?.trim() ? v.trim() : null);
  const set: Partial<typeof purchases.$inferInsert> = {};
  const notes = clean(patch.notes);
  const invoiceNumber = clean(patch.invoiceNumber);
  if (notes !== undefined) set.notes = notes;
  if (invoiceNumber !== undefined) set.invoiceNumber = invoiceNumber;
  if (patch.invoiceUrl !== undefined) {
    set.invoiceUrl = patch.invoiceUrl;
    set.invoiceFileName = patch.invoiceUrl ? clean(patch.invoiceFileName) ?? null : null;
  } else if (patch.invoiceFileName !== undefined) {
    set.invoiceFileName = clean(patch.invoiceFileName);
  }

  let stockChanged = false;
  if (patch.status === "anulada") {
    if (current.status === "anulada") return { ok: false, status: 409, error: "Esta compra ya estaba anulada." };
    const flipped = await db
      .update(purchases)
      .set({ ...set, status: "anulada" })
      .where(and(eq(purchases.id, id), sql`${purchases.status} <> 'anulada'`))
      .returning({ id: purchases.id });
    if (flipped.length === 0) return { ok: false, status: 409, error: "Esta compra ya estaba anulada." };
    for (const it of current.items) {
      if (!it.productId) continue;
      await adjustStock(db, it.productId, { delta: -it.quantity, reason: "Anulación compra " + current.code });
    }
    stockChanged = true;
  } else if (Object.keys(set).length > 0) {
    await db.update(purchases).set(set).where(eq(purchases.id, id));
  }

  // Explicit replacement/removal of an invoice file: free the old Blob (never list/head).
  if (patch.invoiceUrl !== undefined && current.invoiceUrl && current.invoiceUrl !== patch.invoiceUrl) {
    await deleteBlobImages([current.invoiceUrl]);
  }

  const purchase = await getPurchaseById(db, id);
  if (!purchase) return { ok: false, status: 404, error: "Compra no encontrada" };
  return { ok: true, value: { purchase, stockChanged } };
}
