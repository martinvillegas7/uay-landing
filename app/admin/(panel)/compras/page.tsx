import { requireAdminPage } from "@/lib/auth";
import PageHeader from "@/components/admin/page-header";
import PurchasesManager from "@/components/admin/purchases-manager";
import { getProductOptions, getPurchasesSummary, listPurchases } from "@/lib/commerce-data";

export const dynamic = "force-dynamic";
export const metadata = { title: "Compras / Restock" };

export default async function AdminPurchasesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdminPage();
  const sp = await searchParams;
  const [products, purchases, summary] = await Promise.all([getProductOptions(), listPurchases(), getPurchasesSummary()]);
  return (
    <>
      <PageHeader
        eyebrow="Inventario"
        title="Compras / Restock"
        subtitle="Adjunta la factura, suma unidades al esencial y, si quieres, reactiva la disponibilidad. Anular reversa el stock una sola vez."
      />
      <PurchasesManager products={products} initialPurchases={purchases} initialSummary={summary} openNew={sp.nueva === "1"} />
    </>
  );
}
