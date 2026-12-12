import { requireAdminPage } from "@/lib/auth";
import PageHeader from "@/components/admin/page-header";
import SalesManager from "@/components/admin/sales-manager";
import { getProductOptions, getSalesSummary, listSales } from "@/lib/commerce-data";

export const dynamic = "force-dynamic";
export const metadata = { title: "Ventas" };

export default async function AdminSalesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdminPage();
  const sp = await searchParams;
  const [products, sales, summary] = await Promise.all([getProductOptions(), listSales(), getSalesSummary()]);
  return (
    <>
      <PageHeader eyebrow="Ventas" title="Ventas" subtitle="Registra lo vendido. El stock se descuenta al guardar y vuelve si anulas, una sola vez." />
      <SalesManager products={products} initialSales={sales} initialSummary={summary} openNew={sp.nueva === "1"} />
    </>
  );
}
