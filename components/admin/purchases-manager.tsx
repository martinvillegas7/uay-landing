"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Search, Trash2, Eye, Ban, FileText, Upload, Link2, X, PackagePlus, FilterX, ExternalLink } from "lucide-react";
import Modal from "@/components/admin/modal";
import KpiCards from "@/components/admin/kpi-cards";
import { Button, ConfirmDialog, Field, TextArea, TextInput, apiFetch, inputClass } from "@/components/admin/ui";
import { formatCOP } from "@/lib/format";
import {
  formatDateBogota,
  formatDateTimeBogota,
  itemsSummary,
  todayBogota,
  type ProductOption,
  type PurchaseView,
  type PurchasesSummary,
} from "@/lib/commerce";

type Filters = { q: string; status: string; from: string; to: string };
const EMPTY_FILTERS: Filters = { q: "", status: "", from: "", to: "" };
type PurchaseResponse = { purchase: PurchaseView; summary: PurchasesSummary; activated?: number };
type Invoice = { url: string; fileName: string | null } | null;

const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPT = "image/jpeg,image/png,image/webp,application/pdf";

function isPdf(inv: { url: string; fileName?: string | null }) {
  return /\.pdf($|\?)/i.test(inv.fileName ?? "") || /\.pdf($|\?)/i.test(inv.url);
}

/* ---------------- Invoice field (upload or paste URL) ---------------- */

function InvoiceField({ value, onChange, disabled }: { value: Invoice; onChange: (v: Invoice) => void; disabled?: boolean }) {
  const [mode, setMode] = useState<"upload" | "url">("upload");
  const [url, setUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [drag, setDrag] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const upload = async (file: File) => {
    if (!ACCEPT.split(",").includes(file.type)) {
      toast.error("Formato no permitido. Usa JPG, PNG, WEBP o PDF.");
      return;
    }
    if (file.size > MAX_BYTES) {
      toast.error("El archivo supera 5 MB.");
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const data = await apiFetch<{ url: string; fileName: string }>("/api/admin/upload-invoice", { method: "POST", body: fd });
      onChange({ url: data.url, fileName: data.fileName });
      toast.success("Factura adjuntada");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  if (value) {
    return (
      <div className="flex items-center gap-3 border border-stone rounded-xl p-3 bg-white">
        {isPdf(value) ? (
          <span className="w-14 h-14 rounded-lg bg-red-50 text-red-700 flex items-center justify-center shrink-0"><FileText size={24} /></span>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value.url} alt="Factura" className="w-14 h-14 rounded-lg object-cover bg-sand shrink-0" />
        )}
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-[14px] truncate">{value.fileName || "Factura (enlace)"}</p>
          <a href={value.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-bold text-taupe hover:text-foreground">
            <ExternalLink size={12} /> Ver archivo
          </a>
        </div>
        <button type="button" disabled={disabled} onClick={() => onChange(null)} className="w-9 h-9 rounded-full text-taupe hover:text-red-600 hover:bg-red-50 flex items-center justify-center" aria-label="Quitar factura">
          <X size={17} />
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex gap-1 mb-2.5 bg-sand rounded-full p-1 w-fit">
        {(["upload", "url"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={"px-3.5 py-1.5 rounded-full text-[12.5px] font-bold transition-colors " + (mode === m ? "bg-white shadow-sm text-foreground" : "text-taupe")}
          >
            {m === "upload" ? "Subir archivo" : "Pegar URL"}
          </button>
        ))}
      </div>
      {mode === "upload" ? (
        <label
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDrag(false);
            const file = e.dataTransfer.files?.[0];
            if (file && !uploading && !disabled) upload(file);
          }}
          className={
            "flex flex-col items-center justify-center gap-1.5 text-center border-2 border-dashed rounded-xl px-4 py-6 cursor-pointer transition-colors " +
            (drag ? "border-taupe bg-sand" : "border-stone bg-sand/40 hover:bg-sand/70") +
            (uploading ? " opacity-60 pointer-events-none" : "")
          }
        >
          <Upload size={22} className="text-taupe" />
          <span className="text-[14px] font-semibold">{uploading ? "Subiendo factura..." : "Arrastra la factura o haz clic para elegirla"}</span>
          <span className="text-xs text-taupe">JPG, PNG, WEBP o PDF · máx. 5 MB</span>
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPT}
            className="sr-only"
            disabled={uploading || disabled}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) upload(file);
            }}
          />
        </label>
      ) : (
        <div className="flex gap-2">
          <TextInput value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://… (Drive, Dropbox, etc.)" inputMode="url" />
          <Button
            variant="outline"
            onClick={() => {
              try {
                const u = new URL(url.trim());
                if (u.protocol !== "https:" && u.protocol !== "http:") throw new Error();
                onChange({ url: u.toString(), fileName: null });
                setUrl("");
              } catch {
                toast.error("Pega una URL válida (https://…)");
              }
            }}
            className="shrink-0"
          >
            <Link2 size={15} /> Usar
          </Button>
        </div>
      )}
    </div>
  );
}

/* ---------------- Main manager ---------------- */

export default function PurchasesManager({
  products,
  initialPurchases,
  initialSummary,
  openNew = false,
}: {
  products: ProductOption[];
  initialPurchases: PurchaseView[];
  initialSummary: PurchasesSummary;
  openNew?: boolean;
}) {
  const router = useRouter();
  const [purchases, setPurchases] = useState(initialPurchases);
  const [summary, setSummary] = useState(initialSummary);
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [loading, setLoading] = useState(false);
  const [formOpen, setFormOpen] = useState(openNew);
  const [detailId, setDetailId] = useState<number | null>(null);
  const [voidTarget, setVoidTarget] = useState<PurchaseView | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const firstRun = useRef(true);
  const detail = purchases.find((p) => p.id === detailId) ?? null;
  const hasFilters = Object.values(filters).some(Boolean);
  const lastSupplier = purchases.find((p) => p.status !== "anulada")?.supplier ?? "";

  const fetchPurchases = async (f: Filters) => {
    setLoading(true);
    try {
      const params = new URLSearchParams(Object.entries(f).filter(([, v]) => v) as [string, string][]);
      const data = await apiFetch<{ purchases: PurchaseView[]; summary: PurchasesSummary }>("/api/admin/purchases?" + params.toString());
      setPurchases(data.purchases);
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
    const t = setTimeout(() => fetchPurchases(filters), 300);
    return () => clearTimeout(t);
  }, [filters]);

  const applyPurchase = (data: PurchaseResponse) => {
    setPurchases((prev) => prev.map((p) => (p.id === data.purchase.id ? data.purchase : p)));
    setSummary(data.summary);
  };

  const confirmVoid = async () => {
    if (!voidTarget) return;
    setBusyId(voidTarget.id);
    try {
      const data = await apiFetch<PurchaseResponse>("/api/admin/purchases/" + voidTarget.id, {
        method: "PATCH",
        body: JSON.stringify({ status: "anulada" }),
      });
      applyPurchase(data);
      toast.success("Compra " + voidTarget.code + " anulada · se descontaron las unidades del inventario");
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
    if (openNew) router.replace("/admin/compras");
  };

  const cards = [
    { label: "Invertido este mes", value: formatCOP(summary.monthTotal), sub: summary.monthCount + (summary.monthCount === 1 ? " compra este mes" : " compras este mes"), border: "border-charcoal/80", accent: "bg-charcoal" },
    { label: "Total invertido", value: formatCOP(summary.allTotal), sub: "en compras registradas", border: "border-[#B39B7D]", accent: "bg-[#B39B7D]" },
    { label: "Unidades ingresadas", value: summary.totalUnits.toLocaleString("es-CO"), sub: "repuestas al inventario", border: "border-[#7C9A82]", accent: "bg-[#7C9A82]" },
    { label: "Facturas registradas", value: summary.count.toLocaleString("es-CO"), sub: "compras activas", border: "border-[#C9BBA8]", accent: "bg-[#C9BBA8]" },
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
              placeholder="Buscar por código, proveedor, factura o producto"
              className={inputClass + " pl-10"}
              aria-label="Buscar compras"
            />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} className={inputClass + " col-span-2 sm:col-span-1"} aria-label="Filtrar por estado">
              <option value="">Todas</option>
              <option value="recibida">Recibidas</option>
              <option value="anulada">Anuladas</option>
            </select>
            <input type="date" value={filters.from} max={filters.to || undefined} onChange={(e) => setFilters({ ...filters, from: e.target.value })} className={inputClass + ""} aria-label="Desde" title="Desde" />
            <input type="date" value={filters.to} min={filters.from || undefined} onChange={(e) => setFilters({ ...filters, to: e.target.value })} className={inputClass} aria-label="Hasta" title="Hasta" />
          </div>
          <Button onClick={() => setFormOpen(true)} className="shrink-0 py-3">
            <Plus size={17} /> Registrar compra / restock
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
          <h2 className="font-serif text-xl">Historial de compras</h2>
          <span className="text-xs text-taupe font-semibold">{purchases.length} {purchases.length === 1 ? "registro" : "registros"}</span>
        </div>

        {purchases.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <PackagePlus size={34} strokeWidth={1.4} className="mx-auto text-taupe mb-3" />
            <p className="font-semibold">{hasFilters ? "No hay compras con esos filtros." : "Aún no has registrado compras."}</p>
            {!hasFilters && <p className="text-sm text-taupe mt-1">Sube tu factura, carga las cantidades y el restock se hace solo.</p>}
          </div>
        ) : (
          <ul className="divide-y divide-stone border-t border-stone">
            {purchases.map((p) => (
              <li key={p.id} className={"px-4 sm:px-6 py-4 " + (p.status === "anulada" ? "opacity-60" : "hover:bg-sand/30")}>
                <div className="grid grid-cols-1 lg:grid-cols-[170px_1fr_auto_auto] gap-x-5 gap-y-2 lg:items-center">
                  <div className="flex lg:block items-baseline justify-between gap-2">
                    <button type="button" onClick={() => setDetailId(p.id)} className="font-bold hover:underline text-left">{p.code}</button>
                    <p className="text-xs text-taupe lg:mt-0.5">{formatDateBogota(p.purchaseDate)}</p>
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-[14px] truncate">
                      {p.supplier}
                      {p.invoiceNumber && <span className="font-normal text-taupe"> · Factura {p.invoiceNumber}</span>}
                    </p>
                    <p className="text-[13px] text-taupe line-clamp-2">{itemsSummary(p.items)}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {p.status === "anulada" && (
                      <span className="inline-flex px-2.5 py-0.5 rounded-full text-[11.5px] font-bold border bg-red-50 text-red-700 border-red-200">Anulada</span>
                    )}
                    {p.invoiceUrl ? (
                      <a href={p.invoiceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-stone text-[12px] font-bold text-taupe hover:text-foreground hover:bg-sand">
                        <FileText size={13} /> Ver factura
                      </a>
                    ) : (
                      <span className="text-[12px] text-taupe">Sin factura adjunta</span>
                    )}
                  </div>
                  <div className="flex items-center justify-between lg:justify-end gap-4">
                    <div className="lg:text-right">
                      <p className={"font-bold whitespace-nowrap " + (p.status === "anulada" ? "line-through" : "")}>{formatCOP(p.totalCost)}</p>
                      <p className="text-xs text-taupe whitespace-nowrap">+{p.totalUnits} {p.totalUnits === 1 ? "unidad" : "unidades"}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => setDetailId(p.id)} className="w-9 h-9 rounded-full text-taupe hover:text-foreground hover:bg-sand flex items-center justify-center" aria-label={"Ver " + p.code}>
                        <Eye size={17} />
                      </button>
                      {p.status !== "anulada" && (
                        <button type="button" onClick={() => setVoidTarget(p)} className="w-9 h-9 rounded-full text-taupe hover:text-red-700 hover:bg-red-50 flex items-center justify-center" aria-label={"Anular " + p.code} title="Anular compra">
                          <Ban size={16} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <PurchaseFormModal
        open={formOpen}
        onClose={closeForm}
        products={products}
        defaultSupplier={lastSupplier}
        onCreated={async (data) => {
          setSummary(data.summary);
          closeForm();
          await fetchPurchases(filters);
          router.refresh();
        }}
      />

      <PurchaseDetailModal
        purchase={detail}
        onClose={() => setDetailId(null)}
        onVoid={() => detail && setVoidTarget(detail)}
        onSaved={applyPurchase}
      />

      <ConfirmDialog
        open={!!voidTarget}
        title={"¿Anular " + (voidTarget?.code ?? "") + "?"}
        description="Se descontarán del inventario las unidades que ingresó esta compra y quedará en el historial como anulada. Esta acción no se puede deshacer."
        confirmLabel="Sí, anular compra"
        busyLabel="Anulando..."
        busy={!!voidTarget && busyId === voidTarget.id}
        onConfirm={confirmVoid}
        onCancel={() => setVoidTarget(null)}
      />
    </>
  );
}

/* ---------------- Detail ---------------- */

function PurchaseDetailModal({
  purchase,
  onClose,
  onVoid,
  onSaved,
}: {
  purchase: PurchaseView | null;
  onClose: () => void;
  onVoid: () => void;
  onSaved: (data: PurchaseResponse) => void;
}) {
  const purchaseKey = purchase ? `${purchase.id}:${purchase.notes ?? ""}:${purchase.invoiceNumber ?? ""}` : "";
  const [notes, setNotes] = useState(purchase?.notes ?? "");
  const [invoiceNumber, setInvoiceNumber] = useState(purchase?.invoiceNumber ?? "");
  const [saving, setSaving] = useState(false);
  const [syncedPurchaseKey, setSyncedPurchaseKey] = useState(purchaseKey);
  if (purchaseKey !== syncedPurchaseKey) {
    setSyncedPurchaseKey(purchaseKey);
    setNotes(purchase?.notes ?? "");
    setInvoiceNumber(purchase?.invoiceNumber ?? "");
  }

  if (!purchase) return null;

  const patch = async (body: Record<string, unknown>, msg: string) => {
    setSaving(true);
    try {
      const data = await apiFetch<PurchaseResponse>("/api/admin/purchases/" + purchase.id, { method: "PATCH", body: JSON.stringify(body) });
      onSaved(data);
      toast.success(msg);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  };
  const dirty = notes !== (purchase.notes ?? "") || invoiceNumber !== (purchase.invoiceNumber ?? "");
  const invoice: Invoice = purchase.invoiceUrl ? { url: purchase.invoiceUrl, fileName: purchase.invoiceFileName } : null;

  return (
    <Modal
      open
      onClose={onClose}
      title={"Compra " + purchase.code}
      subtitle={purchase.supplier + " · " + formatDateTimeBogota(purchase.purchaseDate)}
      width="max-w-2xl"
      footer={
        purchase.status !== "anulada" ? (
          <div className="flex justify-between items-center gap-3">
            <Button variant="ghost" className="text-red-700 hover:text-red-800 hover:bg-red-50" onClick={onVoid}>
              <Ban size={16} /> Anular compra
            </Button>
            <Button variant="outline" onClick={onClose}>Cerrar</Button>
          </div>
        ) : (
          <p className="text-sm text-red-700 font-semibold">Compra anulada · las unidades ya se descontaron del inventario.</p>
        )
      }
    >
      <div className="border border-stone rounded-xl overflow-hidden mb-6">
        <table className="w-full text-[14px]">
          <thead>
            <tr className="text-left text-[11px] tracking-[0.12em] uppercase text-taupe bg-sand/50">
              <th className="px-4 py-2 font-bold">Producto</th>
              <th className="px-2 py-2 font-bold text-center">Cant.</th>
              <th className="px-2 py-2 font-bold text-right hidden sm:table-cell">Costo unit.</th>
              <th className="px-4 py-2 font-bold text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone">
            {purchase.items.map((i) => (
              <tr key={i.id}>
                <td className="px-4 py-2.5">
                  {i.productName}
                  <span className="sm:hidden block text-xs text-taupe">{formatCOP(i.unitCost)} c/u</span>
                </td>
                <td className="px-2 py-2.5 text-center font-semibold text-emerald-800">+{i.quantity}</td>
                <td className="px-2 py-2.5 text-right hidden sm:table-cell">{formatCOP(i.unitCost)}</td>
                <td className="px-4 py-2.5 text-right font-semibold">{formatCOP(i.lineTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="border-t border-stone bg-sand/30 px-4 py-3 flex justify-between font-bold">
          <span>{purchase.totalUnits} unidades</span>
          <span>{formatCOP(purchase.totalCost)}</span>
        </div>
      </div>

      <div className="mb-5">
        <span className="block text-[13px] font-semibold mb-1.5">Factura adjunta</span>
        <InvoiceField
          value={invoice}
          disabled={saving}
          onChange={(v) =>
            patch(
              { invoiceUrl: v ? v.url : null, invoiceFileName: v ? v.fileName : null },
              v ? "Factura actualizada" : "Factura quitada"
            )
          }
        />
      </div>

      <div className="grid sm:grid-cols-[200px_1fr] gap-3">
        <Field label="N.º de factura">
          <TextInput value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)} maxLength={60} placeholder="Ej: FE-1234" />
        </Field>
        <Field label="Notas">
          <TextArea value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={1000} rows={2} placeholder="Observaciones de la compra" />
        </Field>
      </div>
      {dirty && (
        <div className="flex justify-end mt-2.5">
          <Button onClick={() => patch({ notes, invoiceNumber }, "Cambios guardados")} disabled={saving}>
            {saving ? "Guardando..." : "Guardar cambios"}
          </Button>
        </div>
      )}
    </Modal>
  );
}

/* ---------------- Create form ---------------- */

type Line = { key: string; productId: string; quantity: string; unitCost: string };
const newLine = (): Line => ({ key: Math.random().toString(36).slice(2), productId: "", quantity: "", unitCost: "" });
const toInt = (v: string) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n > 0 ? n : 0;
};

function PurchaseFormModal({
  open,
  onClose,
  products,
  defaultSupplier,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  products: ProductOption[];
  defaultSupplier: string;
  onCreated: (data: PurchaseResponse) => void | Promise<void>;
}) {
  const blank = () => ({ supplier: defaultSupplier, invoiceNumber: "", purchaseDate: todayBogota(), notes: "", activateAvailable: true });
  const [form, setForm] = useState(blank);
  const [invoice, setInvoice] = useState<Invoice>(null);
  const [lines, setLines] = useState<Line[]>([newLine()]);
  const [saving, setSaving] = useState(false);
  const [wasOpen, setWasOpen] = useState(open);
  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);

  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setForm(blank());
      setInvoice(null);
      setLines([newLine()]);
    }
  }

  const added = new Map<string, number>();
  for (const l of lines) if (l.productId) added.set(l.productId, (added.get(l.productId) ?? 0) + toInt(l.quantity));
  const totalUnits = lines.reduce((s, l) => s + toInt(l.quantity), 0);
  const totalCost = lines.reduce((s, l) => s + toInt(l.quantity) * toInt(l.unitCost), 0);
  const setLine = (key: string, patch: Partial<Line>) => setLines((prev) => prev.map((l) => (l.key === key ? { ...l, ...patch } : l)));
  const valid = form.supplier.trim() && lines.length > 0 && lines.every((l) => l.productId && toInt(l.quantity) > 0);

  const submit = async () => {
    if (!valid) {
      toast.error("Completa el proveedor y al menos un producto con cantidad.");
      return;
    }
    setSaving(true);
    try {
      const data = await apiFetch<PurchaseResponse>("/api/admin/purchases", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          invoiceUrl: invoice?.url ?? null,
          invoiceFileName: invoice?.fileName ?? null,
          items: lines.map((l) => ({ productId: l.productId, quantity: toInt(l.quantity), unitCost: toInt(l.unitCost) })),
        }),
      });
      toast.success(
        "Compra " + data.purchase.code + " registrada · +" + data.purchase.totalUnits + " unidades al inventario" +
          (data.activated ? " · " + data.activated + " producto(s) activado(s)" : "")
      );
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
      title="Registrar compra / restock"
      subtitle="Al guardar se suman las unidades al inventario automáticamente."
      footer={
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs text-taupe">+{totalUnits} unidades · costo total</p>
            <p className="font-serif text-[28px] leading-none">{formatCOP(totalCost)}</p>
          </div>
          <div className="flex gap-2.5">
            <Button variant="outline" onClick={onClose} disabled={saving} className="flex-1 sm:flex-none">Cancelar</Button>
            <Button onClick={submit} disabled={saving || !valid} className="flex-1 sm:flex-none">{saving ? "Guardando..." : "Guardar y reponer"}</Button>
          </div>
        </div>
      }
    >
      <h3 className="text-[11px] tracking-[0.14em] uppercase text-taupe font-bold mb-3">Factura</h3>
      <div className="grid sm:grid-cols-3 gap-3 mb-4">
        <Field label="Proveedor *">
          <TextInput value={form.supplier} onChange={(e) => setForm({ ...form, supplier: e.target.value })} placeholder="Ej: Laboratorio o proveedor" maxLength={120} />
        </Field>
        <Field label="N.º de factura">
          <TextInput value={form.invoiceNumber} onChange={(e) => setForm({ ...form, invoiceNumber: e.target.value })} placeholder="Ej: FE-1234" maxLength={60} />
        </Field>
        <Field label="Fecha de compra">
          <TextInput type="date" value={form.purchaseDate} max={todayBogota()} onChange={(e) => setForm({ ...form, purchaseDate: e.target.value })} />
        </Field>
      </div>
      <div className="mb-7">
        <span className="block text-[13px] font-semibold mb-1.5">Factura adjunta</span>
        <InvoiceField value={invoice} onChange={setInvoice} disabled={saving} />
      </div>

      <h3 className="text-[11px] tracking-[0.14em] uppercase text-taupe font-bold mb-3">Productos a reponer</h3>
      <div className="space-y-3 mb-3">
        {lines.map((l, idx) => {
          const p = l.productId ? byId.get(l.productId) : undefined;
          const plus = p ? added.get(p.id) ?? 0 : 0;
          return (
            <div key={l.key} className="border border-stone rounded-xl p-3 sm:p-3.5 bg-white">
              <div className="grid grid-cols-[1fr_1fr_auto] sm:grid-cols-[1fr_110px_150px_auto] gap-2.5 items-end">
                <Field label={"Producto " + (lines.length > 1 ? idx + 1 : "")} className="col-span-3 sm:col-span-1">
                  <select value={l.productId} onChange={(e) => setLine(l.key, { productId: e.target.value })} className={inputClass}>
                    <option value="">Selecciona un producto…</option>
                    {products.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.shortName} · {o.stock} en stock{!o.isVisible ? " (oculto)" : ""}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="+ Cantidad">
                  <TextInput type="number" inputMode="numeric" min={1} step={1} value={l.quantity} onChange={(e) => setLine(l.key, { quantity: e.target.value })} placeholder="0" />
                </Field>
                <Field label="Costo unit. (COP)">
                  <TextInput type="number" inputMode="numeric" min={0} step={100} value={l.unitCost} onChange={(e) => setLine(l.key, { unitCost: e.target.value })} placeholder="Opcional" />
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
                  <span className="text-taupe">
                    Stock: <span className="font-semibold text-foreground">{p.stock} → {p.stock + plus}</span>
                    {p.stock <= 0 && form.activateAvailable && plus > 0 ? " · se activará como disponible" : ""}
                  </span>
                  <span className="font-semibold">{formatCOP(toInt(l.quantity) * toInt(l.unitCost))}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <button type="button" onClick={() => setLines((prev) => [...prev, newLine()])} className="inline-flex items-center gap-1.5 text-[13px] font-bold text-taupe hover:text-foreground mb-6">
        <Plus size={15} /> Agregar otro producto
      </button>

      <label className="flex items-start gap-3 bg-sand/60 rounded-xl p-4 mb-5 cursor-pointer">
        <input
          type="checkbox"
          checked={form.activateAvailable}
          onChange={(e) => setForm({ ...form, activateAvailable: e.target.checked })}
          className="mt-0.5 w-4 h-4 accent-[#1C1B19]"
        />
        <span className="text-[14px]">
          <span className="font-semibold">Activar como disponible los productos que estaban en 0</span>
          <span className="block text-xs text-taupe mt-0.5">Así vuelven a aparecer en la tienda como disponibles apenas entra el stock.</span>
        </span>
      </label>

      <Field label="Notas">
        <TextArea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Observaciones de la compra…" maxLength={1000} rows={2} />
      </Field>
    </Modal>
  );
}
