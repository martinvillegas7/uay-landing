import { requireAdminPage } from "@/lib/auth";
import PageHeader from "@/components/admin/page-header";
import PasswordForm from "@/components/admin/password-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Configuración" };

const ENV_VARS = [
  ["DATABASE_URL", "Conexión de Neon Postgres. Sin ella la landing usa los textos del código y el login queda bloqueado."],
  ["ADMIN_SESSION_SECRET", "Secreto de al menos 32 caracteres para firmar la cookie uay_admin_session."],
  ["ADMIN_EMAIL", "Correo del primer ingreso, cuando todavía no hay usuarios."],
  ["ADMIN_PASSWORD", "Contraseña del primer ingreso. Después se cambia desde aquí."],
  ["BLOB_READ_WRITE_TOKEN", "Token de Vercel Blob para subir fotos de productos y facturas."],
];

export default async function AdminSettingsPage() {
  const session = await requireAdminPage();
  return (
    <>
      <PageHeader eyebrow="Cuenta" title="Configuración" subtitle={`Sesión iniciada como ${session.email}`} />
      <div className="max-w-2xl space-y-6">
        <div className="rounded-2xl border border-stone bg-white p-5 sm:p-6">
          <h2 className="mb-4 font-serif text-xl text-forest">Cambiar contraseña</h2>
          <p className="mb-4 text-sm text-taupe">Al cambiarla se cierran las sesiones anteriores.</p>
          <PasswordForm />
        </div>
        <div className="rounded-2xl border border-stone bg-white p-5 sm:p-6">
          <h2 className="mb-2 font-serif text-xl text-forest">Variables en Vercel</h2>
          <p className="mb-4 text-sm text-taupe">Solo los nombres. Los valores se configuran en el proyecto, nunca en este panel.</p>
          <ul className="divide-y divide-stone">
            {ENV_VARS.map(([name, text]) => (
              <li key={name} className="py-3">
                <p className="font-mono text-[13px] font-semibold text-forest">{name}</p>
                <p className="mt-1 text-sm text-taupe">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
