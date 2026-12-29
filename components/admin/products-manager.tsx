"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Search, Pencil, Minus } from "lucide-react";
import type { StoreProduct } from "@/lib/types";
import { formatCOP } from "@/lib/format";
import { Button, Card, StockBadge, Toggle, apiFetch, inputClass } from "@/components/admin/ui";

type Filter = "all" | "available" | "unavailable" | "low" | "out" | "hidden";

export default function ProductsManager({ initialProducts }: { initialProducts: StoreProduct[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initialProducts);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [adjusting, setAdjusting] = useState<StoreProduct | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((p) => {
      if (q && ![p.name, p.shortName, p.eyebrow, p.size].some((s) => s.toLowerCase().includes(q))) return false;
      switch (filter) {
        case "available":
          return p.isAvailable;
        case "unavailable":
          return !p.isAvailable;
        case "low":
          return p.stock > 0 && p.stock <= p.lowStockThreshold;
        case "out":
          return p.stock <= 0;
        case "hidden":
          return !p.isVisible;
        default:
          return true;
      }
    });
  }, [items, query, filter]);

  const update = (id: string, patch: Partial<StoreProduct>) =>
    setItems((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));

  const changeStock = async (p: StoreProduct, body: { delta?: number; set?: number; reason?: string }) => {
    setBusyId(p.id);
    try {
      const res = await apiFetch<{ newStock: number }>(`/api/admin/products/${p.id}/stock`, {
        method: "POST",
        body: JSON.stringify(body),
      });
      update(p.id, { stock: res.newStock });
      toast.success(`${p.shortName}: stock ${res.newStock}`);
      router.refresh();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusyId(null);
    }
  };

  const toggleAvailability = async (p: StoreProduct, value: boolean) => {
    setBusyId(p.id);
    update(p.id, { isAvailable: value });
    try {
      await apiFetch(`/api/admin/products/${p.id}`, { method: "PATCH", body: JSON.stringify({ isAvailable: value }) });
      toast.success(value ? "Producto disponible" : "Producto marcado como no disponible");
    } catch (err) {
      update(p.id, { isAvailable: !value });
      toast.error((err as Error).message);
    } finally {
      setBusyId(null);
    }
  };

  const toggleVisible = async (p: StoreProduct, value: boolean) => {
    setBusyId(p.id);
    update(p.id, { isVisible: value });
    try {
      await apiFetch(`/api/admin/products/${p.id}`, { method: "PATCH", body: JSON.stringify({ isVisible: value }) });
      toast.success(value ? `${p.shortName}: visible en la tienda` : `${p.shortName}: oculto en la tienda`);
      router.refresh();
    } catch (err) {
      update(p.id, { isVisible: !value });
      toast.error((err as Error).message);
    } finally {
      setBusyId(null);
    }
  };

  const FILTERS: { key: Filter; label: string }[] = [
    { key: "all", label: "Todos" },
    { key: "available", label: "Disponibles" },
    { key: "unavailable", label: "No disponibles" },
    { key: "low", label: "Stock bajo" },
    { key: "out", label: "Agotados" },
    { key: "hidden", label: "Ocultos" },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-taupe" />
          <input
            className={`${inputClass} pl-10`}
            placeholder="Buscar por nombre o tamaño..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <Link href="/admin/productos/nuevo" className="btn btn-cta !py-2.5 !px-5 !text-sm justify-center">
          <Plus size={16} /> Nuevo producto
        </Link>
      </div>

      <div className="flex gap-2 flex-wrap">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            className={`px-3.5 py-1.5 rounded-full text-[13px] font-semibold border transition-colors ${
              filter === f.key ? "bg-charcoal text-white border-charcoal" : "bg-white border-stone text-taupe hover:text-foreground"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card className="p-10 text-center text-taupe">No hay productos que coincidan.</Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((p) => (
            <Card key={p.id} className={`p-4 flex flex-col xl:flex-row xl:items-center gap-4 ${!p.isVisible ? "bg-sand/40" : ""}`}>
              <div className="flex items-center gap-4 flex-1 min-w-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.image} alt="" className="w-16 h-16 rounded-xl object-cover bg-sand shrink-0" />
                <div className="min-w-0">
                  <p className="text-[11px] tracking-[0.14em] uppercase text-taupe font-bold">{p.eyebrow || p.size}</p>
                  <Link href={`/admin/productos/${p.id}`} className="font-serif text-lg leading-tight hover:text-taupe block truncate">
                    {p.shortName}
                  </Link>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <span className="font-semibold text-[14px]">{formatCOP(p.price)}</span>
                    {p.size && <span className="text-[12.5px] text-taupe">{p.size}</span>}
                    <StockBadge stock={p.stock} threshold={p.lowStockThreshold} isAvailable={p.isAvailable} />
                    {!p.isVisible && (
                      <span className="text-[11.5px] font-bold text-taupe border border-stone rounded-full px-2 py-0.5">Oculto en tienda</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-x-4 gap-y-3 flex-wrap xl:justify-end">
                <div className="flex items-center border border-stone rounded-full">
                  <button
                    type="button"
                    disabled={busyId === p.id || p.stock <= 0}
                    onClick={() => changeStock(p, { delta: -1, reason: "Venta / salida" })}
                    className="w-9 h-9 flex items-center justify-center rounded-l-full hover:bg-sand disabled:opacity-40"
                    aria-label="Restar 1"
                  >
                    <Minus size={15} />
                  </button>
                  <StockInput
                    stock={p.stock}
                    disabled={busyId === p.id}
                    label={`Stock de ${p.shortName}`}
                    onCommit={(n) => changeStock(p, { set: n, reason: "Ajuste directo" })}
                  />
                  <button
                    type="button"
                    disabled={busyId === p.id}
                    onClick={() => changeStock(p, { delta: 1, reason: "Entrada de inventario" })}
                    className="w-9 h-9 flex items-center justify-center rounded-r-full hover:bg-sand disabled:opacity-40"
                    aria-label="Sumar 1"
                  >
                    <Plus size={15} />
                  </button>
                </div>
                <Button variant="outline" className="!px-3.5 !py-2" onClick={() => setAdjusting(p)} disabled={busyId === p.id}>
                  Ajustar
                </Button>
                <div className="flex items-center gap-4 rounded-full border border-stone bg-white px-3.5 py-1.5">
                  <Toggle
                    checked={p.isAvailable}
                    disabled={busyId === p.id}
                    onChange={(v) => toggleAvailability(p, v)}
                    label="Disponible"
                  />
                  <span className="w-px h-5 bg-stone" aria-hidden="true" />
                  <Toggle
                    checked={p.isVisible}
                    disabled={busyId === p.id}
                    onChange={(v) => toggleVisible(p, v)}
                    label="Visible"
                  />
                </div>
                <Link
                  href={`/admin/productos/${p.id}`}
                  className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] font-bold border border-stone hover:bg-sand"
                >
                  <Pencil size={14} /> Editar
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}

      {adjusting && (
        <AdjustDialog
          product={adjusting}
          onClose={() => setAdjusting(null)}
          onSubmit={async (body) => {
            await changeStock(adjusting, body);
            setAdjusting(null);
          }}
        />
      )}
    </div>
  );
}

function AdjustDialog({
  product,
  onClose,
  onSubmit,
}: {
  product: StoreProduct;
  onClose: () => void;
  onSubmit: (body: { delta?: number; set?: number; reason?: string }) => Promise<void>;
}) {
  const [mode, setMode] = useState<"delta" | "set">("delta");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const REASONS = ["Entrada de inventario", "Venta / salida", "Conteo de inventario", "Producto dañado", "Regalo / muestra"];

  const submit = async () => {
    const n = Number(amount);
    if (!Number.isInteger(n) || (mode === "set" && n < 0) || (mode === "delta" && n === 0)) {
      toast.error(mode === "set" ? "Escribe la cantidad total (0 o más)." : "Escribe una cantidad distinta de 0 (usa negativo para restar).");
      return;
    }
    setBusy(true);
    await onSubmit(mode === "set" ? { set: n, reason } : { delta: n, reason });
    setBusy(false);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-xl space-y-4" onClick={(e) => e.stopPropagation()}>
        <div>
          <h3 className="font-serif text-2xl">Ajustar inventario</h3>
          <p className="text-sm text-taupe">
            {product.shortName} · stock actual <b className="text-foreground">{product.stock}</b>
          </p>
        </div>
        <div className="flex gap-2">
          {(["delta", "set"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`flex-1 px-3 py-2 rounded-xl text-[13px] font-semibold border ${mode === m ? "bg-charcoal text-white border-charcoal" : "border-stone text-taupe"}`}
            >
              {m === "delta" ? "Sumar / restar" : "Fijar total"}
            </button>
          ))}
        </div>
        <input
          type="number"
          inputMode="numeric"
          className={inputClass}
          placeholder={mode === "delta" ? "Ej: 12 o -2" : "Ej: 25"}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          autoFocus
        />
        <div>
          <input className={inputClass} placeholder="Motivo (opcional)" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={200} />
          <div className="flex gap-1.5 flex-wrap mt-2">
            {REASONS.map((r) => (
              <button key={r} type="button" onClick={() => setReason(r)} className="text-[12px] px-2.5 py-1 rounded-full bg-sand text-taupe hover:text-foreground">
                {r}
              </button>
            ))}
          </div>
        </div>
        <div className="flex justify-end gap-2.5 pt-1">
          <Button variant="outline" onClick={onClose} disabled={busy}>Cancelar</Button>
          <Button onClick={submit} disabled={busy}>{busy ? "Guardando..." : "Guardar ajuste"}</Button>
        </div>
      </div>
    </div>
  );
}

/** Stock number between − and + that can be edited directly. Saves on Enter or blur. */
function StockInput({
  stock,
  disabled,
  label,
  onCommit,
}: {
  stock: number;
  disabled?: boolean;
  label: string;
  onCommit: (n: number) => Promise<void> | void;
}) {
  const [draft, setDraft] = useState(String(stock));
  const [syncedStock, setSyncedStock] = useState(stock);
  const skipBlur = useRef(false);

  if (stock !== syncedStock) {
    setSyncedStock(stock);
    setDraft(String(stock));
  }

  const commit = () => {
    const t = draft.trim();
    const n = Number(t);
    if (t === "" || !/^\d+$/.test(t) || !Number.isInteger(n) || n < 0 || n === stock) {
      setDraft(String(stock));
      return;
    }
    void onCommit(n);
  };

  return (
    <input
      type="text"
      inputMode="numeric"
      pattern="[0-9]*"
      value={draft}
      disabled={disabled}
      aria-label={label}
      title="Escribe la cantidad total y presiona Enter"
      onFocus={(e) => e.currentTarget.select()}
      onChange={(e) => setDraft(e.target.value.replace(/\D/g, ""))}
      onBlur={() => {
        if (skipBlur.current) {
          skipBlur.current = false;
          return;
        }
        commit();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          e.currentTarget.blur();
        } else if (e.key === "Escape") {
          skipBlur.current = true;
          setDraft(String(stock));
          e.currentTarget.blur();
        }
      }}
      className="w-12 h-8 mx-0.5 rounded-lg bg-transparent text-center font-bold text-[14px] tabular-nums outline-none hover:bg-sand focus:bg-sand focus:ring-2 focus:ring-taupe/30 disabled:opacity-60 [appearance:textfield]"
    />
  );
}
