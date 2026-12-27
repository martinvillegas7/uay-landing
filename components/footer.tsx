import Image from "next/image"
import { navLinks, whatsAppHref } from "@/lib/catalog"
import type { SiteContent } from "@/lib/types"

export function Footer({ content }: { content: SiteContent }) {
  const year = new Date().getFullYear()
  const handle = content.general.instagramHandle.replace(/^@/, "")

  return (
    <footer className="bg-forest text-linen">
      <div className="mx-auto max-w-[1200px] px-5 py-16 sm:px-8 lg:px-10 lg:py-20">
        <div className="grid gap-14 lg:grid-cols-[1.3fr_0.8fr_1.1fr] lg:gap-12">
          <div>
            <Image src="/images/logo-gold.png" alt="UAY Sabiduría Ancestral" width={700} height={700} sizes="96px" className="h-24 w-24" />
            <p className="mt-6 max-w-sm font-serif text-3xl leading-snug text-linen">
              {content.footer.tagline} <span className="text-gold italic">{content.footer.taglineAccent}</span>
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-linen/75">{content.footer.description}</p>
          </div>

          <nav aria-label="Pie de página">
            <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-gold">{content.footer.mapLabel}</p>
            <ul className="mt-5 space-y-3">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="text-sm text-linen/85 transition-colors hover:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold">
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-gold">{content.footer.writeLabel}</p>
            <a
              href={whatsAppHref(content.general.orderMessage, content.general.whatsappNumber)}
              target="_blank"
              rel="noopener noreferrer"
              className="group mt-5 flex items-center justify-between gap-4 border-b border-white/15 py-4"
            >
              <span className="text-sm text-linen">{content.general.whatsappDisplay}</span>
              <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-linen/60 transition-colors group-hover:text-gold">
                Escribir
              </span>
            </a>

            <div className="mt-6 flex flex-col gap-2 text-sm">
              <a
                href={content.general.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-linen/85 transition-colors hover:text-gold"
              >
                {content.footer.instagramLabel} @{handle}
              </a>
              <a
                href={content.general.beaconsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-linen/85 transition-colors hover:text-gold"
              >
                {content.footer.beaconsLabel}
              </a>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-2 border-t border-white/15 pt-6 text-[11px] tracking-[0.08em] text-linen/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} UAY · Sabiduría Ancestral</p>
          <p>{content.footer.legal}</p>
        </div>
      </div>
    </footer>
  )
}
