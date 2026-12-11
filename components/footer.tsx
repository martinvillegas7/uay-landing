import Image from "next/image"
import { BEACONS_URL, INSTAGRAM_HANDLE, INSTAGRAM_URL, WHATSAPP_LINES, messages, navLinks, whatsAppHref } from "@/lib/catalog"

export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="bg-forest text-linen">
      <div className="mx-auto max-w-[1200px] px-5 py-16 sm:px-8 lg:px-10 lg:py-20">
        <div className="grid gap-14 lg:grid-cols-[1.3fr_0.8fr_1.1fr] lg:gap-12">
          <div>
            <Image
              src="/images/logo-gold.png"
              alt="UAY Sabiduría Ancestral"
              width={700}
              height={700}
              className="h-24 w-24"
            />
            <p className="mt-6 max-w-sm font-serif text-3xl leading-snug text-linen">
              El cuidado personal es un acto <span className="text-gold italic">sagrado.</span>
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-linen/75">
              Cosmética consciente. Aceite de cacay y protector solar mineral FPS 70, formulados con respeto por la
              piel y por el océano.
            </p>
          </div>

          <nav aria-label="Pie de página">
            <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-gold">Mapa</p>
            <ul className="mt-5 space-y-3">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="text-sm text-linen/85 transition-colors hover:text-gold">
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-gold">Escribir</p>
            <ul className="mt-5">
              {WHATSAPP_LINES.map((line) => (
                <li key={line.id} className="border-b border-white/15">
                  <a
                    href={whatsAppHref(line.phone, messages.order)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-4 py-4"
                  >
                    <span>
                      <span className="block text-[10px] font-medium uppercase tracking-[0.18em] text-gold">
                        {line.label}
                      </span>
                      <span className="mt-1 block text-sm text-linen">{line.full}</span>
                    </span>
                    <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-linen/60 transition-colors group-hover:text-gold">
                      Escribir
                    </span>
                  </a>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-col gap-2 text-sm">
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-linen/85 transition-colors hover:text-gold"
              >
                Instagram {INSTAGRAM_HANDLE}
              </a>
              <a
                href={BEACONS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-linen/85 transition-colors hover:text-gold"
              >
                Beacons
              </a>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-2 border-t border-white/15 pt-6 text-[11px] tracking-[0.08em] text-linen/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} UAY · Sabiduría Ancestral</p>
          <p>Cosmética consciente · Colombia</p>
        </div>
      </div>
    </footer>
  )
}
