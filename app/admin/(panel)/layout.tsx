import { requireAdminPage } from "@/lib/auth";
import AdminNav from "@/components/admin/admin-nav";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdminPage();
  return (
    <div className="min-h-screen">
      <AdminNav userName={session.name} userEmail={session.email} />
      <main className="lg:pl-[260px]">
        <div className="mx-auto max-w-[1200px] px-4 py-6 sm:px-8 sm:py-10">{children}</div>
      </main>
    </div>
  );
}
