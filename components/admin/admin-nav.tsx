"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { LayoutDashboard, Package, FileText, Settings, ExternalLink, LogOut, Menu, X, ShoppingBag, PackagePlus } from "lucide-react";
import { toast } from "sonner";

const LINKS = [
  { href: "/admin", label: "Resumen", icon: LayoutDashboard, exact: true },
  { href: "/admin/productos", label: "Productos e Inventario", icon: Package },
  { href: "/admin/ventas", label: "Ventas", icon: ShoppingBag },
  { href: "/admin/compras", label: "Compras / Restock", icon: PackagePlus },
  { href: "/admin/contenido", label: "Copys y Contenido", icon: FileText },
  { href: "/admin/configuracion", label: "Configuración", icon: Settings },
];

export default function AdminNav({ userName, userEmail }: { userName: string; userEmail: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const logout = async () => {
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
    } finally {
      toast.success("Sesión cerrada");
      router.replace("/admin/login");
      router.refresh();
    }
  };

  const nav = (
    <nav className="flex flex-col gap-1">
      {LINKS.map(({ href, label, icon: Icon, exact }) => {
        const active = exact ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={() => setOpen(false)}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[14px] font-semibold transition-colors ${
              active ? "bg-forest text-linen" : "text-taupe hover:bg-linen hover:text-forest"
            }`}
          >
            <Icon size={18} strokeWidth={1.8} />
            {label}
          </Link>
        );
      })}
      <a
        href="/"
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[14px] font-semibold text-taupe hover:bg-linen hover:text-forest"
      >
        <ExternalLink size={18} strokeWidth={1.8} />
        Ver la landing
      </a>
      <button
        type="button"
        onClick={logout}
        className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-[14px] font-semibold text-taupe hover:bg-red-50 hover:text-red-700"
      >
        <LogOut size={18} strokeWidth={1.8} />
        Cerrar sesión
      </button>
    </nav>
  );

  return (
    <>
      <aside className="fixed inset-y-0 left-0 hidden w-[260px] flex-col border-r border-ink/10 bg-white p-5 lg:flex">
        <Link href="/admin" className="mb-8 mt-1 flex items-center gap-3 px-2">
          <Image src="/images/logo-dark.png" alt="UAY Sabiduría Ancestral" width={700} height={700} className="h-12 w-12" />
          <span>
            <span className="block font-serif text-xl leading-none text-forest">UAY</span>
            <span className="mt-1 block text-[10px] font-bold tracking-[0.18em] text-[#D6B980] uppercase">Admin</span>
          </span>
        </Link>
        {nav}
        <div className="mt-auto border-t border-ink/10 px-2 pt-6 text-xs text-taupe">
          <p className="text-[13px] font-semibold text-ink">{userName}</p>
          <p className="truncate">{userEmail}</p>
        </div>
      </aside>

      <header className="sticky top-0 z-40 border-b border-ink/10 bg-white/95 backdrop-blur lg:hidden">
        <div className="flex h-16 items-center justify-between px-4">
          <Link href="/admin" className="flex items-center gap-2">
            <Image src="/images/logo-dark.png" alt="UAY" width={700} height={700} className="h-10 w-10" />
            <span className="text-[10px] font-bold tracking-[0.18em] text-[#D6B980] uppercase">Admin</span>
          </Link>
          <button
            type="button"
            onClick={() => setOpen(!open)}
            className="flex h-10 w-10 items-center justify-center rounded-xl hover:bg-linen"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={open}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        {open && <div className="border-t border-ink/10 px-4 pt-3 pb-4">{nav}</div>}
      </header>
    </>
  );
}
