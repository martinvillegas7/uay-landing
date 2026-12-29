"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Search, Trash2, Eye, Ban, Phone, MapPin, ShoppingBag, FilterX } from "lucide-react";
import Modal from "@/components/admin/modal";
import KpiCards from "@/components/admin/kpi-cards";
import { Button, ConfirmDialog, Field, TextArea, TextInput, apiFetch, inputClass } from "@/components/admin/ui";
import { formatCOP } from "@/lib/format";
import {
  PAYMENT_METHODS,
  PAYMENT_STYLES,
  SALE_CREATE_STATUSES,
  SALE_STATUSES,
  SALE_STATUS_LABELS,
  SALE_STATUS_STYLES,
  formatDateBogota,
  formatDateTimeBogota,
  itemsSummary,
  todayBogota,
  type ProductOption,
  type SaleStatus,
  type SaleView,
  type SalesSummary,
} from "@/lib/commerce";

type Filters = { q: string; status: string; paymentMethod: string; from: string; to: string };
const EMPTY_FILTERS: Filters = { q: "", status: "", paymentMethod: "", from: "", to: "" };

type SaleResponse = { sale: SaleView; summary: SalesSummary };

export function PaymentBadge({ method }: { method: string }) {
  return (
    <span className={"inline-flex px-2.5 py-0.5 rounded-full text-[11.5px] font-bold border whitespace-nowrap " + (PAYMENT_STYLES[method] ?? PAYMENT_STYLES.Otro)}>
      {method}
    </span>
  );
}

function StatusSelect({
  sale,
  disabled,
  onChange,
}: {
  sale: SaleView;
  disabled?: boolean;
  onChange: (status: SaleStatus) => void;
}) {
  if (sale.status === "anulada") {
    return (
      <span className={"inline-flex px-2.5 py-1 rounded-full text-[11.5px] font-bold border " + SALE_STATUS_STYLES.anulada}>
        Anulada
      </span>
    );
  }
  return (
    <select
      value={sale.status}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value as SaleStatus)}
      aria-label={"Estado de " + sale.code}
      className={
        "appearance-none cursor-pointer pl-2.5 pr-7 py-1 rounded-full text-[12px] font-bold border bg-[length:12px] bg-no-repeat bg-[right_8px_center] disabled:opacity-60 " +
        SALE_STATUS_STYLES[sale.status]
      }
      style={{
        backgroundImage:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%238C8279' stroke-width='2.5'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
      }}
    >
      {SALE_STATUSES.map((s) => (
        <option key={s} value={s}>
          {s === "anulada" ? "Anular venta…" : SALE_STATUS_LABELS[s]}
        </option>
      ))}
    </select>
  );
}

export default function SalesManager({
  products,
  initialSales,
  initialSummary,
  openNew = false,
}: {
  products: ProductOption[];
  initialSales: SaleView[];
  initialSummary: SalesSummary;
  openNew?: boolean;
}) {
  const router = useRouter();
  const [sales, setSales] = useState(initialSales);
  const [summary, setSummary] = useState(initialSummary);
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [loading, setLoading] = useState(false);
  const [formOpen, setFormOpen] = useState(openNew);
  const [detailId, setDetailId] = useState<number | null>(null);
  const [voidTarget, setVoidTarget] = useState<SaleView | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const firstRun = useRef(true);
  const detail = sales.find((s) => s.id === detailId) ?? null;
  const hasFilters = Object.values(filters).some(Boolean);

  const fetchSales = async (f: Filters) => {
    setLoading(true);
    try {
      const params = new URLSearchParams(Object.entries(f).filter(([, v]) => v) as [string, string][]);
      const data = await apiFetch<{ sales: SaleView[]; summary: SalesSummary }>("/api/admin/sales?" + params.toString());
      setSales(data.sales);
      setSummary(data.summary);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    const t = setTimeout(() => fetchSales(filters), 300);
    return () => clearTimeout(t);
  }, [filters]);

  const applySale = (data: SaleResponse) => {
    setSales((prev) => prev.map((s) => (s.id === data.sale.id ? data.sale : s)));
    setSummary(data.summary);
  };

  const changeStatus = async (sale: SaleView, status: SaleStatus) => {
    if (status === sale.status) return;
    if (status === "anulada") {
      setVoidTarget(sale);
      return;
    }
    setBusyId(sale.id);
    try {
      const data = await apiFetch<SaleResponse>("/api/admin/sales/" + sale.id, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      applySale(data);
      toast.success(sale.code + " · " + SALE_STATUS_LABELS[status]);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusyId(null);
    }
  };

  const confirmVoid = async () => {
    if (!voidTarget) return;
    setBusyId(voidTarget.id);
    try {
      const data = await apiFetch<SaleResponse>("/api/admin/sales/" + voidTarget.id, {
        method: "PATCH",
        body: JSON.stringify({ status: "anulada" }),
      });
      applySale(data);
      toast.success("Venta " + voidTarget.code + " anulada · stock devuelto al inventario");
      setVoidTarget(null);
      router.refresh();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusyId(null);
    }
  };

  const closeForm = () => {
    setFormOpen(false);
    if (openNew) router.replace("/admin/ventas");
  };

  const cards = [
    { label: "Ventas del mes", value: formatCOP(summary.monthTotal), sub: summary.monthUnits.toLocaleString("es-CO") + " unidades vendidas", border: "border-charcoal/80", accent: "bg-charcoal" },
    { label: "Transacciones del mes", value: summary.monthCount.toLocaleString("es-CO"), sub: "ventas activas este mes", border: "border-[#7C9A82]", accent: "bg-[#7C9A82]" },
    { label: "Total histórico", value: formatCOP(summary.allTotal), sub: summary.activeCount.toLocaleString("es-CO") + " ventas en total", border: "border-[#B39B7D]", accent: "bg-[#B39B7D]" },
    { label: "Ticket promedio", value: formatCOP(summary.averageTicket), sub: "por venta (sin anuladas)", border: "border-[#C9BBA8]", accent: "bg-[#C9BBA8]" },
  ];

  return (
    <>
      <KpiCards cards={cards} className="mb-6" />

      <div className="bg-white border border-stone rounded-2xl p-4 sm:p-5 mb-5">
        <div className="flex flex-col lg:flex-row gap-3 lg:items-end">
          <div className="relative flex-1 min-w-0">
            <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-taupe pointer-events-none" />
            <input
              value={filters.q}
              onChange={(e) => setFilters({ ...filters, q: e.target.value })}
              placeholder="Buscar por código, cliente, teléfono o producto"
              className={inputClass + " pl-10"}
              aria-label="Buscar ventas"
            />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 lg:w-auto">
            <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} className={inputClass} aria-label="Filtrar por estado">
              <option value="">Todos los estados</option>
              {SALE_STATUSES.map((s) => (
                <option key={s} value={s}>{SALE_STATUS_LABELS[s]}</option>
              ))}
            </select>
            <select value={filters.paymentMethod} onChange={(e) => setFilters({ ...filters, paymentMethod: e.target.value })} className={inputClass} aria-label="Filtrar por método de pago">
              <option value="">Todos los pagos</option>
              {PAYMENT_METHODS.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <input type="date" value={filters.from} max={filters.to || undefined} onChange={(e) => setFilters({ ...filters, from: e.target.value })} className={inputClass} aria-label="Desde" title="Desde" />
            <input type="date" value={filters.to} min={filters.from || undefined} onChange={(e) => setFilters({ ...filters, to: e.target.value })} className={inputClass} aria-label="Hasta" title="Hasta" />
          </div>
          <Button onClick={() => setFormOpen(true)} className="shrink-0 py-3">
            <Plus size={17} /> Registrar venta
          </Button>
        </div>
        {hasFilters && (
          <button type="button" onClick={() => setFilters(EMPTY_FILTERS)} className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-bold text-taupe hover:text-foreground">
            <FilterX size={15} /> Limpiar filtros
          </button>
        )}
      </div>

      <section className={"bg-white border border-stone rounded-2xl transition-opacity " + (loading ? "opacity-60" : "")}>
        <div className="flex items-center justify-between px-5 sm:px-6 pt-5 pb-3">
          <h2 className="font-serif text-xl">Histórico de ventas</h2>
          <span className="text-xs text-taupe font-semibold">{sales.length} {sales.length === 1 ? "transacción" : "transacciones"}</span>
        </div>

        {sales.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <ShoppingBag size={34} strokeWidth={1.4} className="mx-auto text-taupe mb-3" />
            <p className="font-semibold">{hasFilters ? "No hay ventas con esos filtros." : "Aún no has registrado ventas."}</p>
            {!hasFilters && (
              <p className="text-sm text-taupe mt-1">Registra tu primera venta y el inventario se descuenta solo.</p>
            )}
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-[14px]">
                <thead>
                  <tr className="text-left text-[11px] tracking-[0.12em] uppercase text-taupe border-y border-stone bg-sand/40">
                    <th className="px-6 py-2.5 font-bold">Venta</th>
                    <th className="px-3 py-2.5 font-bold">Cliente</th>
                    <th className="px-3 py-2.5 font-bold">Productos</th>
                    <th className="px-3 py-2.5 font-bold">Pago</th>
                    <th className="px-3 py-2.5 font-bold">Estado</th>
                    <th className="px-3 py-2.5 font-bold text-right">Total</th>
                    <th className="px-6 py-2.5" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone">
                  {sales.map((s) => (
                    <tr key={s.id} className={s.status === "anulada" ? "opacity-60" : "hover:bg-sand/30"}>
                      <td className="px-6 py-3.5 align-top">
                        <button type="button" onClick={() => setDetailId(s.id)} className="font-bold hover:underline">{s.code}</button>
                        <p className="text-xs text-taupe mt-0.5">{formatDateBogota(s.saleDate)}</p>
                      </td>
                      <td className="px-3 py-3.5 align-top max-w-[180px]">
                        <p className="font-semibold truncate">{s.customerName}</p>
                        {s.customerCity && <p className="text-xs text-taupe truncate">{s.customerCity}</p>}
                      </td>
                      <td className="px-3 py-3.5 align-top max-w-[260px]">
                        <p className="text-[13px] line-clamp-2">{itemsSummary(s.items)}</p>
                      </td>
                      <td className="px-3 py-3.5 align-top"><PaymentBadge method={s.paymentMethod} /></td>
                      <td className="px-3 py-3.5 align-top">
                        <StatusSelect sale={s} disabled={busyId === s.id} onChange={(st) => changeStatus(s, st)} />
                      </td>
                      <td className={"px-3 py-3.5 align-top text-right font-bold whitespace-nowrap " + (s.status === "anulada" ? "line-through" : "")}>
                        {formatCOP(s.total)}
                      </td>
                      <td className="px-6 py-3.5 align-top text-right whitespace-nowrap">
                        <button type="button" onClick={() => setDetailId(s.id)} className="inline-flex items-center gap-1 text-[13px] font-bold text-taupe hover:text-foreground">
                          <Eye size={15} /> Ver
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <ul className="lg:hidden divide-y divide-stone border-t border-stone">
              {sales.map((s) => (
                <li key={s.id} className={"px-4 sm:px-6 py-4 " + (s.status === "anulada" ? "opacity-60" : "")}>
                  <div className="flex items-start justify-between gap-3">
                    <button type="button" onClick={() => setDetailId(s.id)} className="text-left min-w-0">
                      <p className="font-bold">{s.code} <span className="font-normal text-xs text-taupe">· {formatDateBogota(s.saleDate)}</span></p>
                      <p className="font-semibold text-[14px] truncate mt-0.5">{s.customerName}{s.customerCity ? " · " + s.customerCity : ""}</p>
                    </button>
                    <p className={"font-bold whitespace-nowrap " + (s.status === "anulada" ? "line-through" : "")}>{formatCOP(s.total)}</p>
                  </div>
                  <p className="text-[13px] text-taupe mt-1.5 line-clamp-2">{itemsSummary(s.items)}</p>
                  <div className="flex items-center justify-between gap-2 mt-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <PaymentBadge method={s.paymentMethod} />
                      <StatusSelect sale={s} disabled={busyId === s.id} onChange={(st) => changeStatus(s, st)} />
                    </div>
                    <button type="button" onClick={() => setDetailId(s.id)} className="inline-flex items-center gap-1 text-[13px] font-bold text-taupe hover:text-foreground">
                      <Eye size={15} /> Detalle
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <SaleFormModal
        open={formOpen}
        onClose={closeForm}
        products={products}
        onCreated={async (data) => {
          setSummary(data.summary);
          closeForm();
          await fetchSales(filters);
          router.refresh();
        }}
      />

      <SaleDetailModal
        sale={detail}
        onClose={() => setDetailId(null)}
        busy={detail ? busyId === detail.id : false}
        onStatus={(st) => detail && changeStatus(detail, st)}
        onSaved={applySale}
      />

      <ConfirmDialog
        open={!!voidTarget}
        title={"¿Anular " + (voidTarget?.code ?? "") + "?"}
        description="La venta queda en el histórico como anulada y las unidades vuelven al inventario. Esta acción no se puede deshacer."
        confirmLabel="Sí, anular venta"
        busyLabel="Anulando..."
        busy={!!voidTarget && busyId === voidTarget.id}
        onConfirm={confirmVoid}
        onCancel={() => setVoidTarget(null)}
      />
    </>
  );
}

/* ------------------------------------------------------------------ */

function SaleDetailModal({
  sale,
  onClose,
  busy,
  onStatus,
  onSaved,
}: {
  sale: SaleView | null;
  onClose: () => void;
  busy: boolean;
  onStatus: (s: SaleStatus) => void;
  onSaved: (data: SaleResponse) => void;
}) {
  const saleKey = sale ? `${sale.id}:${sale.notes ?? ""}` : "";
  const [notes, setNotes] = useState(sale?.notes ?? "");
  const [saving, setSaving] = useState(false);
  const [syncedSaleKey, setSyncedSaleKey] = useState(saleKey);
  if (saleKey !== syncedSaleKey) {
    setSyncedSaleKey(saleKey);
    setNotes(sale?.notes ?? "");
  }

  if (!sale) return null;
  const saveNotes = async () => {
    setSaving(true);
    try {
      const data = await apiFetch<SaleResponse>("/api/admin/sales/" + sale.id, {
        method: "PATCH",
        body: JSON.stringify({ notes }),
      });
      onSaved(data);
      toast.success("Notas guardadas");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  };
  const units = sale.items.reduce((s, i) => s + i.quantity, 0);

  return (
    <Modal
      open
      onClose={onClose}
      title={"Venta " + sale.code}
      subtitle={formatDateTimeBogota(sale.saleDate)}
      width="max-w-2xl"
      footer={
        sale.status !== "anulada" ? (
          <div className="flex justify-between items-center gap-3">
            <Button variant="ghost" className="text-red-700 hover:text-red-800 hover:bg-red-50" onClick={() => onStatus("anulada")} disabled={busy}>
              <Ban size={16} /> Anular venta
            </Button>
            <Button variant="outline" onClick={onClose}>Cerrar</Button>
          </div>
        ) : (
          <p className="text-sm text-red-700 font-semibold">Venta anulada · las unidades ya volvieron al inventario.</p>
        )
      }
    >
      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        <div className="bg-sand/60 rounded-xl p-4">
          <p className="text-[11px] tracking-[0.12em] uppercase text-taupe font-bold mb-1.5">Cliente</p>
          <p className="font-semibold">{sale.customerName}</p>
          {sale.customerPhone && (
            <a href={"https://wa.me/" + sale.customerPhone.replace(/\D/g, "").replace(/^(?=3\d{9}$)/, "57")} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm text-taupe hover:text-foreground mt-1">
              <Phone size={14} /> {sale.customerPhone}
            </a>
          )}
          {sale.customerCity && (
            <p className="flex items-center gap-1.5 text-sm text-taupe mt-1"><MapPin size={14} /> {sale.customerCity}</p>
          )}
        </div>
        <div className="bg-sand/60 rounded-xl p-4">
          <p className="text-[11px] tracking-[0.12em] uppercase text-taupe font-bold mb-2">Pago y estado</p>
          <div className="flex flex-wrap items-center gap-2">
            <PaymentBadge method={sale.paymentMethod} />
            <StatusSelect sale={sale} disabled={busy} onChange={onStatus} />
          </div>
        </div>
      </div>

      <div className="border border-stone rounded-xl overflow-hidden mb-6">
        <table className="w-full text-[14px]">
          <thead>
            <tr className="text-left text-[11px] tracking-[0.12em] uppercase text-taupe bg-sand/50">
              <th className="px-4 py-2 font-bold">Producto</th>
              <th className="px-2 py-2 font-bold text-center">Cant.</th>
              <th className="px-2 py-2 font-bold text-right hidden sm:table-cell">Precio</th>
              <th className="px-4 py-2 font-bold text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone">
            {sale.items.map((i) => (
              <tr key={i.id}>
                <td className="px-4 py-2.5">
                  {i.productName}
                  <span className="sm:hidden block text-xs text-taupe">{formatCOP(i.unitPrice)} c/u</span>
                </td>
                <td className="px-2 py-2.5 text-center font-semibold">{i.quantity}</td>
                <td className="px-2 py-2.5 text-right hidden sm:table-cell">{formatCOP(i.unitPrice)}</td>
                <td className="px-4 py-2.5 text-right font-semibold">{formatCOP(i.lineTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="border-t border-stone bg-sand/30 px-4 py-3 text-sm space-y-1">
          <div className="flex justify-between"><span className="text-taupe">Subtotal ({units} uds.)</span><span>{formatCOP(sale.subtotal)}</span></div>
          {sale.shippingCost > 0 && <div className="flex justify-between"><span className="text-taupe">Envío</span><span>{formatCOP(sale.shippingCost)}</span></div>}
          {sale.discount > 0 && <div className="flex justify-between"><span className="text-taupe">Descuento</span><span>−{formatCOP(sale.discount)}</span></div>}
          <div className="flex justify-between font-bold text-[16px] pt-1"><span>Total</span><span>{formatCOP(sale.total)}</span></div>
        </div>
      </div>

      <Field label="Notas internas">
        <TextArea value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={1000} placeholder="Guía de envío, observaciones, etc." />
      </Field>
      {notes !== (sale.notes ?? "") && (
        <div className="flex justify-end mt-2.5">
          <Button onClick={saveNotes} disabled={saving}>{saving ? "Guardando..." : "Guardar notas"}</Button>
        </div>
      )}
    </Modal>
  );
}

/* ------------------------------------------------------------------ */

type Line = { key: string; productId: string; quantity: string; unitPrice: string };
const newLine = (): Line => ({ key: Math.random().toString(36).slice(2), productId: "", quantity: "1", unitPrice: "" });
const toInt = (v: string) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n > 0 ? n : 0;
};

function SaleFormModal({
  open,
  onClose,
  products,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  products: ProductOption[];
  onCreated: (data: SaleResponse) => void | Promise<void>;
}) {
  const blank = () => ({
    customerName: "",
    customerPhone: "",
    customerCity: "",
    paymentMethod: "Transferencia" as string,
    status: "pagada" as string,
    shippingCost: "",
    discount: "",
    saleDate: todayBogota(),
    notes: "",
  });
  const [form, setForm] = useState(blank);
  const [lines, setLines] = useState<Line[]>([newLine()]);
  const [saving, setSaving] = useState(false);
  const [wasOpen, setWasOpen] = useState(open);
  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);

  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setForm(blank());
      setLines([newLine()]);
    }
  }

  const subtotal = lines.reduce((s, l) => s + toInt(l.quantity) * toInt(l.unitPrice), 0);
  const total = Math.max(0, subtotal + toInt(form.shippingCost) - toInt(form.discount));
  // units requested per product across lines (for stock warnings)
  const requested = new Map<string, number>();
  for (const l of lines) if (l.productId) requested.set(l.productId, (requested.get(l.productId) ?? 0) + toInt(l.quantity));

  const setLine = (key: string, patch: Partial<Line>) => setLines((prev) => prev.map((l) => (l.key === key ? { ...l, ...patch } : l)));
  const valid = form.customerName.trim() && lines.length > 0 && lines.every((l) => l.productId && toInt(l.quantity) > 0);

  const submit = async () => {
    if (!valid) {
      toast.error("Completa el cliente y al menos un producto con cantidad.");
      return;
    }
    setSaving(true);
    try {
      const data = await apiFetch<SaleResponse>("/api/admin/sales", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          shippingCost: toInt(form.shippingCost),
          discount: toInt(form.discount),
          items: lines.map((l) => ({ productId: l.productId, quantity: toInt(l.quantity), unitPrice: toInt(l.unitPrice) })),
        }),
      });
      toast.success("Venta " + data.sale.code + " registrada · inventario actualizado");
      await onCreated(data);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Registrar venta"
      subtitle="Al guardar se descuentan las unidades del inventario automáticamente."
      footer={
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs text-taupe">Total de la venta</p>
            <p className="font-serif text-[28px] leading-none">{formatCOP(total)}</p>
          </div>
          <div className="flex gap-2.5">
            <Button variant="outline" onClick={onClose} disabled={saving} className="flex-1 sm:flex-none">Cancelar</Button>
            <Button onClick={submit} disabled={saving || !valid} className="flex-1 sm:flex-none">{saving ? "Guardando..." : "Guardar venta"}</Button>
          </div>
        </div>
      }
    >
      <h3 className="text-[11px] tracking-[0.14em] uppercase text-taupe font-bold mb-3">Productos</h3>
      <div className="space-y-3 mb-3">
        {lines.map((l, idx) => {
          const p = l.productId ? byId.get(l.productId) : undefined;
          const req = p ? requested.get(p.id) ?? 0 : 0;
          const over = p ? req > p.stock : false;
          return (
            <div key={l.key} className="border border-stone rounded-xl p-3 sm:p-3.5 bg-white">
              <div className="grid grid-cols-[1fr_auto] sm:grid-cols-[1fr_96px_140px_auto] gap-2.5 items-end">
                <Field label={"Producto " + (lines.length > 1 ? idx + 1 : "")} className="col-span-2 sm:col-span-1">
                  <select
                    value={l.productId}
                    onChange={(e) => {
                      const prod = byId.get(e.target.value);
                      setLine(l.key, { productId: e.target.value, unitPrice: prod ? String(prod.price) : l.unitPrice });
                    }}
                    className={inputClass}
                  >
                    <option value="">Selecciona un producto…</option>
                    {products.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.shortName} · {formatCOP(o.price)} · {o.stock} en stock{!o.isVisible ? " (oculto)" : ""}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Cantidad">
                  <TextInput type="number" inputMode="numeric" min={1} step={1} value={l.quantity} onChange={(e) => setLine(l.key, { quantity: e.target.value })} />
                </Field>
                <Field label="Precio unit. (COP)">
                  <TextInput type="number" inputMode="numeric" min={0} step={100} value={l.unitPrice} onChange={(e) => setLine(l.key, { unitPrice: e.target.value })} placeholder="0" />
                </Field>
                <button
                  type="button"
                  onClick={() => setLines((prev) => (prev.length > 1 ? prev.filter((x) => x.key !== l.key) : [newLine()]))}
                  className="w-10 h-[42px] rounded-xl border border-stone text-taupe hover:text-red-600 hover:border-red-200 flex items-center justify-center"
                  aria-label="Quitar producto"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              {p && (
                <div className="flex flex-wrap items-center justify-between gap-2 mt-2 text-xs">
                  <span className={over ? "text-red-700 font-semibold" : "text-taupe"}>
                    {over
                      ? "Solo hay " + p.stock + " en stock (el inventario quedará en 0)"
                      : "Stock: " + p.stock + " → " + (p.stock - req)}
                  </span>
                  <span className="font-semibold">{formatCOP(toInt(l.quantity) * toInt(l.unitPrice))}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <button type="button" onClick={() => setLines((prev) => [...prev, newLine()])} className="inline-flex items-center gap-1.5 text-[13px] font-bold text-taupe hover:text-foreground mb-7">
        <Plus size={15} /> Agregar otro producto
      </button>

      <h3 className="text-[11px] tracking-[0.14em] uppercase text-taupe font-bold mb-3">Cliente</h3>
      <div className="grid sm:grid-cols-3 gap-3 mb-7">
        <Field label="Nombre *">
          <TextInput value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} placeholder="Ej: Laura Gómez" maxLength={120} />
        </Field>
        <Field label="Teléfono / WhatsApp">
          <TextInput value={form.customerPhone} onChange={(e) => setForm({ ...form, customerPhone: e.target.value })} placeholder="300 123 4567" inputMode="tel" maxLength={40} />
        </Field>
        <Field label="Ciudad">
          <TextInput value={form.customerCity} onChange={(e) => setForm({ ...form, customerCity: e.target.value })} placeholder="Medellín" maxLength={80} />
        </Field>
      </div>

      <h3 className="text-[11px] tracking-[0.14em] uppercase text-taupe font-bold mb-3">Pago</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
        <Field label="Método de pago">
          <select value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })} className={inputClass}>
            {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </Field>
        <Field label="Estado">
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={inputClass}>
            {SALE_CREATE_STATUSES.map((s) => <option key={s} value={s}>{SALE_STATUS_LABELS[s]}</option>)}
          </select>
        </Field>
        <Field label="Fecha de la venta" className="col-span-2 sm:col-span-1">
          <TextInput type="date" value={form.saleDate} max={todayBogota()} onChange={(e) => setForm({ ...form, saleDate: e.target.value })} />
        </Field>
        <Field label="Envío (COP)">
          <TextInput type="number" inputMode="numeric" min={0} step={100} value={form.shippingCost} onChange={(e) => setForm({ ...form, shippingCost: e.target.value })} placeholder="0" />
        </Field>
        <Field label="Descuento (COP)">
          <TextInput type="number" inputMode="numeric" min={0} step={100} value={form.discount} onChange={(e) => setForm({ ...form, discount: e.target.value })} placeholder="0" />
        </Field>
      </div>
      <Field label="Notas" className="mb-5">
        <TextArea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Dirección, guía de envío, observaciones…" maxLength={1000} rows={2} />
      </Field>

      <div className="bg-sand/60 rounded-xl p-4 text-sm space-y-1.5">
        <div className="flex justify-between"><span className="text-taupe">Subtotal</span><span className="font-semibold">{formatCOP(subtotal)}</span></div>
        <div className="flex justify-between"><span className="text-taupe">Envío</span><span>{formatCOP(toInt(form.shippingCost))}</span></div>
        <div className="flex justify-between"><span className="text-taupe">Descuento</span><span>−{formatCOP(toInt(form.discount))}</span></div>
        <div className="flex justify-between font-bold text-[16px] pt-1.5 border-t border-stone"><span>Total</span><span>{formatCOP(total)}</span></div>
      </div>
    </Modal>
  );
}
