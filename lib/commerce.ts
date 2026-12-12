/**
 * Shared (client + server) constants and types for Ventas and Compras.
 * Keep this file free of server-only imports.
 */

export const PAYMENT_METHODS = ["Transferencia", "Nequi", "Daviplata", "Contra entrega", "Otro"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const SALE_STATUSES = ["pendiente", "pagada", "enviada", "entregada", "anulada"] as const;
export type SaleStatus = (typeof SALE_STATUSES)[number];
/** Statuses you can pick when registering a sale (anular is a separate action). */
export const SALE_CREATE_STATUSES = ["pagada", "pendiente", "enviada", "entregada"] as const;

export const SALE_STATUS_LABELS: Record<SaleStatus, string> = {
  pendiente: "Pendiente",
  pagada: "Pagada",
  enviada: "Enviada",
  entregada: "Entregada",
  anulada: "Anulada",
};

export const SALE_STATUS_STYLES: Record<SaleStatus, string> = {
  pendiente: "bg-amber-50 text-amber-800 border-amber-200",
  pagada: "bg-emerald-50 text-emerald-800 border-emerald-200",
  enviada: "bg-sky-50 text-sky-800 border-sky-200",
  entregada: "bg-linen text-forest border-stone",
  anulada: "bg-red-50 text-red-700 border-red-200",
};

export const PAYMENT_STYLES: Record<string, string> = {
  Transferencia: "bg-[#E7EFE9] text-forest border-[#C9D9CE]",
  Nequi: "bg-[#F4ECF7] text-[#6B2C7E] border-[#E4D3EC]",
  Daviplata: "bg-[#FDECEC] text-[#8E2F2F] border-[#F3D0D0]",
  "Contra entrega": "bg-[#F8F3E8] text-[#6E5A32] border-[#E7DCC4]",
  Otro: "bg-linen text-taupe border-stone",
};

export const PURCHASE_STATUSES = ["recibida", "anulada"] as const;
export type PurchaseStatus = (typeof PURCHASE_STATUSES)[number];

export interface SaleItemView {
  id: number;
  productId: string | null;
  productName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface SaleView {
  id: number;
  code: string;
  customerName: string;
  customerPhone: string | null;
  customerCity: string | null;
  paymentMethod: string;
  status: SaleStatus;
  subtotal: number;
  shippingCost: number;
  discount: number;
  total: number;
  notes: string | null;
  saleDate: string;
  createdAt: string;
  items: SaleItemView[];
}

export interface SalesSummary {
  monthTotal: number;
  monthCount: number;
  monthUnits: number;
  allTotal: number;
  activeCount: number;
  averageTicket: number;
}

export interface PurchaseItemView {
  id: number;
  productId: string | null;
  productName: string;
  quantity: number;
  unitCost: number;
  lineTotal: number;
}

export interface PurchaseView {
  id: number;
  code: string;
  supplier: string;
  invoiceNumber: string | null;
  invoiceUrl: string | null;
  invoiceFileName: string | null;
  status: PurchaseStatus;
  totalCost: number;
  totalUnits: number;
  notes: string | null;
  purchaseDate: string;
  createdAt: string;
  items: PurchaseItemView[];
}

export interface PurchasesSummary {
  monthTotal: number;
  monthCount: number;
  allTotal: number;
  totalUnits: number;
  count: number;
}

export interface ProductOption {
  id: string;
  name: string;
  shortName: string;
  price: number;
  stock: number;
  lowStockThreshold: number;
  image: string;
  isAvailable: boolean;
  isVisible: boolean;
}

export const EMPTY_SALES_SUMMARY: SalesSummary = {
  monthTotal: 0,
  monthCount: 0,
  monthUnits: 0,
  allTotal: 0,
  activeCount: 0,
  averageTicket: 0,
};

export const EMPTY_PURCHASES_SUMMARY: PurchasesSummary = {
  monthTotal: 0,
  monthCount: 0,
  allTotal: 0,
  totalUnits: 0,
  count: 0,
};

export const BOGOTA_TZ = "America/Bogota";

/** Today's date (YYYY-MM-DD) in Bogotá. */
export function todayBogota(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: BOGOTA_TZ }).format(new Date());
}

/** YYYY-MM-DD (Bogotá) of a date or ISO string. */
export function dayBogota(value: string | Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: BOGOTA_TZ }).format(new Date(value));
}

const dateFmt = new Intl.DateTimeFormat("es-CO", { dateStyle: "medium", timeZone: BOGOTA_TZ });
const dateTimeFmt = new Intl.DateTimeFormat("es-CO", { dateStyle: "medium", timeStyle: "short", timeZone: BOGOTA_TZ });

export function formatDateBogota(value: string | Date): string {
  return dateFmt.format(new Date(value));
}
export function formatDateTimeBogota(value: string | Date): string {
  return dateTimeFmt.format(new Date(value));
}

export function itemsSummary(items: { productName: string; quantity: number }[]): string {
  return items.map((i) => i.quantity + "× " + i.productName).join(", ");
}
