import { requireAdminPage } from "@/lib/auth";
import PageHeader from "@/components/admin/page-header";
import ProductForm from "@/components/admin/product-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Nuevo producto" };

export default async function NewProductPage() {
  await requireAdminPage();
  return (
    <>
      <PageHeader eyebrow="Catálogo" title="Nuevo producto" />
      <ProductForm />
    </>
  );
}
