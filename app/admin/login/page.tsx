import Image from "next/image";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/db";
import { ensureDatabaseReady } from "@/lib/db/bootstrap";
import LoginForm from "@/components/admin/login-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Iniciar sesión" };

async function databaseNotice(): Promise<string | null> {
  if (!isDatabaseConfigured()) {
    return "Falta conectar la base de datos. Agrega DATABASE_URL (Neon Postgres) en las variables de entorno de Vercel para poder iniciar sesión.";
  }
  try {
    await ensureDatabaseReady();
    return null;
  } catch {
    return "La base de datos no responde. Revisa que DATABASE_URL sea válida y que Neon esté disponible.";
  }
}

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) redirect("/admin");
  const notice = await databaseNotice();

  return (
    <main className="flex min-h-screen items-center justify-center bg-linen p-5">
      <div className="w-full max-w-[420px] border border-ink/10 bg-white p-8 shadow-[0_24px_60px_-30px_rgba(27,48,34,0.35)] sm:p-10">
        <div className="mb-8 text-center">
          <Image src="/images/logo-dark.png" alt="UAY Sabiduría Ancestral" width={700} height={700} className="mx-auto h-16 w-16" priority />
          <p className="mt-6 text-[11px] font-bold tracking-[0.22em] text-[#D6B980] uppercase">UAY · Sabiduría Ancestral</p>
          <h1 className="mt-3 font-serif text-4xl text-forest">Panel de administración</h1>
          <p className="mt-2 text-sm text-taupe">Productos, inventario, ventas, compras y los textos de la landing.</p>
        </div>
        <LoginForm notice={notice} />
      </div>
    </main>
  );
}
