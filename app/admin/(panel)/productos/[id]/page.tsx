import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/auth";
import { getProductByIdOrSlug } from "@/lib/store-data";
import PageHeader from "@/components/admin/page-header";
import ProductForm from "@/components/admin/product-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Editar producto" };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const { id } = await params;
  const product = await getProductByIdOrSlug(id, true);
  if (!product) notFound();
  return (
    <>
      <PageHeader eyebrow="Editar producto" title={product.shortName} />
      <ProductForm key={product.id + String(product.updatedAt ?? "")} product={product} />
    </>
  );
}
