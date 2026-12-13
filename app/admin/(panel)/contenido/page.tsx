import { requireAdminPage } from "@/lib/auth";
import { getSiteContent } from "@/lib/store-data";
import PageHeader from "@/components/admin/page-header";
import ContentEditor from "@/components/admin/content-editor";

export const dynamic = "force-dynamic";
export const metadata = { title: "Copys y Contenido" };

export default async function AdminContentPage() {
  await requireAdminPage();
  const content = await getSiteContent();
  return (
    <>
      <PageHeader eyebrow="Contenido" title="Copys y Contenido" subtitle="Los textos de la landing. Al guardar se publican de inmediato." />
      <ContentEditor initial={content} />
    </>
  );
}
