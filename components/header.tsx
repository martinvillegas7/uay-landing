"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Menu, X } from "lucide-react"
import { navLinks } from "@/lib/catalog"
import { WhatsAppButton } from "@/components/whatsapp-button"

export function Header({
  announcementHighlight,
  announcementRest,
  orderMessage,
  phone,
}: {
  announcementHighlight: string
  announcementRest: string
  orderMessage: string
  phone: string
}) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : ""
    return () => {
      document.body.style.overflow = ""
    }
  }, [open])

  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-white">
      <div className="border-b border-ink/10 bg-linen">
        <p className="px-4 py-2 text-center text-[10px] leading-relaxed font-medium uppercase tracking-[0.16em] text-forest/80 sm:text-[11px] sm:tracking-[0.22em]">
          {announcementHighlight} <span className="px-1.5 text-gold">·</span> {announcementRest}
        </p>
      </div>

      <div className="border-b border-ink/10">
        <div className="mx-auto flex h-[4.25rem] max-w-[1280px] items-center justify-between gap-6 px-5 lg:h-[4.75rem] lg:px-10">
          <Link href="/" className="shrink-0" aria-label="UAY, inicio">
            <Image
              src="/images/logo-dark.png"
              alt="UAY Sabiduría Ancestral"
              width={700}
              height={700}
              sizes="56px"
              className="h-12 w-12 lg:h-14 lg:w-14"
            />
          </Link>

          <nav className="hidden items-center gap-7 xl:gap-9 lg:flex" aria-label="Principal">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-[11px] font-medium uppercase tracking-[0.16em] text-ink/75 transition-colors hover:text-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forest"
              >
                {link.name}
              </a>
            ))}
          </nav>

          <div className="hidden lg:block">
            <WhatsAppButton message={orderMessage} phone={phone}>
              Pedir por WhatsApp
            </WhatsAppButton>
          </div>

          <button
            type="button"
            className="inline-flex size-10 items-center justify-center text-ink lg:hidden"
            aria-expanded={open}
            aria-controls="menu-movil"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="menu-movil"
          className="absolute inset-x-0 top-full z-40 h-[calc(100dvh-100%)] overflow-y-auto border-b border-ink/10 bg-white px-5 py-6 lg:hidden"
          aria-label="Móvil"
        >
          <ul className="flex flex-col">
            {navLinks.map((link) => (
              <li key={link.href} className="border-b border-ink/10">
                <a
                  href={link.href}
                  className="block py-4 font-serif text-3xl text-ink"
                  onClick={() => setOpen(false)}
                >
                  {link.name}
                </a>
              </li>
            ))}
          </ul>
          <div className="pt-6">
            <WhatsAppButton message={orderMessage} phone={phone} className="w-full">
              Pedir por WhatsApp
            </WhatsAppButton>
          </div>
        </nav>
      )}
    </header>
  )
}
