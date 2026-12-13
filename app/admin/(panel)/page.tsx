import Link from "next/link";
import { requireAdminPage } from "@/lib/auth";
import { formatCOP, getAllProductsAdmin, getRecentStockMovements } from "@/lib/store-data";
import PageHeader from "@/components/admin/page-header";
import { StockBadge } from "@/components/admin/ui";
import KpiCards from "@/components/admin/kpi-cards";
import { getPurchasesSummary, getSalesSummary } from "@/lib/commerce-data";
import { ShoppingBag, PackagePlus, Plus } from "lucide-react";

export const dynamic = "force-dynamic";
export const metadata = { title: "Resumen" };

const dateFmt = new Intl.DateTimeFormat("es-CO", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/Bogota",
});

export default async function AdminDashboard() {
  const session = await requireAdminPage();
  const [items, movements, salesSummary, purchasesSummary] = await Promise.all([
    getAllProductsAdmin(),
    getRecentStockMovements(12),
    getSalesSummary(),
    getPurchasesSummary(),
  ]);

  const active = items.filter((p) => p.isAvailable && p.isVisible);
  const units = items.reduce((s, p) => s + Math.max(p.stock, 0), 0);
  const value = items.reduce((s, p) => s + Math.max(p.stock, 0) * p.price, 0);
  const out = items.filter((p) => p.stock <= 0);
  const low = items.filter((p) => p.stock > 0 && p.stock <= p.lowStockThreshold);
  const alerts = [...out, ...low];

  const cards = [
    { label: "Productos activos", value: String(active.length), sub: `de ${items.length} en total`, border: "border-forest", accent: "bg-forest" },
    { label: "Unidades en inventario", value: units.toLocaleString("es-CO"), sub: "sumando los esenciales", border: "border-[#7C9A82]", accent: "bg-[#7C9A82]" },
    { label: "Valor del inventario", value: formatCOP(value), sub: "a precio de venta", border: "border-[#D6B980]", accent: "bg-[#D6B980]" },
    {
      label: "Alertas de stock",
      value: String(alerts.length),
      sub: `${out.length} agotados · ${low.length} bajos`,
      warn: alerts.length > 0,
      border: alerts.length > 0 ? "border-amber-400" : "border-stone",
      accent: alerts.length > 0 ? "bg-amber-400" : "bg-stone",
    },
  ];

  const salesCards = [
    { label: "Ventas del mes", value: formatCOP(salesSummary.monthTotal), sub: salesSummary.monthUnits.toLocaleString("es-CO") + " unidades vendidas", border: "border-forest", accent: "bg-forest" },
    { label: "Transacciones del mes", value: salesSummary.monthCount.toLocaleString("es-CO"), sub: "ventas activas", border: "border-[#7C9A82]", accent: "bg-[#7C9A82]" },
    { label: "Ticket promedio", value: formatCOP(salesSummary.averageTicket), sub: "histórico, sin anuladas", border: "border-[#D6B980]", accent: "bg-[#D6B980]" },
    { label: "Invertido este mes", value: formatCOP(purchasesSummary.monthTotal), sub: purchasesSummary.monthCount + " compras / restock", border: "border-earth", accent: "bg-earth" },
  ];

  return (
    <>
      <PageHeader eyebrow="Resumen" title={`Hola, ${session.name.split(" ")[0]}`} subtitle="Así va UAY hoy, en hora de Colombia." />

      <div className="mb-6 flex flex-wrap gap-2.5">
        <Link href="/admin/ventas?nueva=1" className="inline-flex items-center gap-2 rounded-full bg-forest px-4.5 py-2.5 text-[13.5px] font-bold text-linen transition-colors hover:bg-ink">
          <ShoppingBag size={16} /> Nueva venta
        </Link>
        <Link href="/admin/compras?nueva=1" className="inline-flex items-center gap-2 rounded-full border border-stone bg-white px-4.5 py-2.5 text-[13.5px] font-bold transition-colors hover:bg-linen">
          <PackagePlus size={16} /> Registrar compra / restock
        </Link>
        <Link href="/admin/productos/nuevo" className="inline-flex items-center gap-2 rounded-full border border-stone bg-white px-4.5 py-2.5 text-[13.5px] font-bold transition-colors hover:bg-linen">
          <Plus size={16} /> Nuevo producto
        </Link>
      </div>

      <KpiCards cards={cards} className="mb-4" />

      <div className="mt-7 mb-3 flex items-center justify-between">
        <h2 className="font-serif text-xl text-forest">Ventas y compras del mes</h2>
        <Link href="/admin/ventas" className="text-[13px] font-bold text-taupe hover:text-forest">
          Ver ventas →
        </Link>
      </div>
      <KpiCards compact cards={salesCards} className="mb-8" />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.3fr_1fr]">
        <section className="rounded-2xl border border-stone bg-white p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-xl text-forest">Stock bajo y agotados</h2>
            <Link href="/admin/productos" className="text-[13px] font-bold text-taupe hover:text-forest">
              Ver inventario →
            </Link>
          </div>
          {alerts.length === 0 ? (
            <p className="py-6 text-center text-sm text-taupe">Todo en orden: ningún esencial con stock bajo.</p>
          ) : (
            <ul className="divide-y divide-stone">
              {alerts.map((p) => (
                <li key={p.id} className="flex items-center gap-3 py-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.image} alt="" className="h-11 w-11 rounded-lg bg-linen object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-semibold">{p.shortName}</p>
                    <p className="text-xs text-taupe">Alerta en {p.lowStockThreshold} unidades</p>
                  </div>
                  <StockBadge stock={p.stock} threshold={p.lowStockThreshold} isAvailable={true} />
                  <Link href={`/admin/productos/${p.id}`} className="text-[13px] font-bold whitespace-nowrap text-taupe hover:text-forest">
                    Editar
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-stone bg-white p-5 sm:p-6">
          <h2 className="mb-4 font-serif text-xl text-forest">Movimientos recientes</h2>
          {movements.length === 0 ? (
            <p className="py-6 text-center text-sm text-taupe">Aún no hay movimientos de inventario.</p>
          ) : (
            <ul className="space-y-3">
              {movements.map((m) => (
                <li key={m.id} className="flex items-start gap-3">
                  <span
                    className={`w-12 shrink-0 rounded-full py-0.5 text-center text-[13px] font-bold ${
                      m.delta > 0 ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"
                    }`}
                  >
                    {m.delta > 0 ? `+${m.delta}` : m.delta}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-semibold">{m.productName}</p>
                    <p className="text-xs text-taupe">
                      {m.reason} · {m.previousStock} → {m.newStock} · {dateFmt.format(new Date(m.createdAt))}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
