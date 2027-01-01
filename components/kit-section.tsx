import Link from "next/link"
import type { KitContent } from "@/lib/types"
import { formatCOP } from "@/lib/format"
import { KIT_PATH } from "@/lib/product-pages"
import { kitSavingsAmount, kitSeparateTotal } from "@/lib/pricing"
import { FillImage } from "@/components/fill-image"
import { WhatsAppButton } from "@/components/whatsapp-button"

export function KitSection({ kit, phone }: { kit: KitContent; phone: string }) {
  const separateTotal = kitSeparateTotal(kit)
  const savings = kitSavingsAmount(kit)

  return (
    <section id="kit" className="bg-linen">
      <div className="mx-auto grid max-w-[1280px] lg:grid-cols-2">
        <figure className="relative min-h-[420px] lg:min-h-[720px]">
          <Link href={KIT_PATH} className="absolute inset-0">
            <FillImage
              src={kit.image}
              alt={kit.imageAlt || "Kit UAY: protector solar mineral y aceite de cacay"}
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover object-[center_45%]"
            />
          </Link>
        </figure>

        <div className="px-5 py-16 sm:px-10 lg:px-16 lg:py-24">
          <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-gold">
            <Link href={KIT_PATH} className="transition-colors hover:text-forest">
              {kit.eyebrow}
            </Link>
          </p>
          <h2 className="mt-4 font-serif text-5xl leading-[0.95] font-medium tracking-[-0.03em] text-ink sm:text-6xl">{kit.title}</h2>
          <p className="mt-3 font-serif text-3xl text-forest italic sm:text-4xl">{kit.subtitle}</p>
          <p className="mt-6 max-w-md text-[15px] leading-[1.75] font-light text-ink/75">{kit.description}</p>

          <ul className="mt-8 border-t border-ink/10">
            {kit.includes.map((item) => (
              <li key={item.name} className="flex items-baseline justify-between gap-4 border-b border-ink/10 py-4">
                <span>
                  <span className="block font-serif text-[1.65rem] leading-tight text-ink sm:text-2xl">{item.name}</span>
                  <span className="mt-1 block text-[11px] font-medium uppercase tracking-[0.16em] text-earth">{item.when}</span>
                </span>
                <span className="shrink-0 font-serif text-xl text-ink">{formatCOP(item.price)}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex items-end justify-between gap-4">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-earth">{kit.priceLabel}</p>
            <p className="font-serif text-4xl leading-none text-ink">
              {formatCOP(kit.price)}
              <span className="ml-2 font-sans text-[11px] tracking-[0.14em] text-earth">COP</span>
            </p>
          </div>
          {savings > 0 ? (
            <p className="mt-3 text-sm leading-relaxed text-ink/70">
              Por separado {formatCOP(separateTotal)}. Ahorro {formatCOP(savings)}.
            </p>
          ) : null}

          <div className="mt-8">
            <WhatsAppButton message={kit.whatsappMessage} phone={phone}>
              {kit.cta}
            </WhatsAppButton>
          </div>
        </div>
      </div>
    </section>
  )
}
