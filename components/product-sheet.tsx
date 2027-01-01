import Link from "next/link"
import type { KitContent, StoreProduct } from "@/lib/types"
import { formatCOP, isSoldOut } from "@/lib/format"
import { KIT_NAME, kitImageAlt, productImageAlt } from "@/lib/product-pages"

const GALLERY_ALTS: Record<string, string> = {
  "/images/uay-aceite-cacay-madera-horizontal.jpg":
    "Frasco y caja del Aceite de Cacay UAY vistos desde arriba sobre madera",
  "/images/uay-protector-solar-caja.jpg":
    "Protector Solar Mineral UAY dentro de una caja abierta, junto a la caja del Aceite de Cacay",
}
import { kitSavingsAmount, kitSeparateTotal } from "@/lib/pricing"
import { FillImage } from "@/components/fill-image"
import { WhatsAppButton } from "@/components/whatsapp-button"

function Breadcrumb({ current }: { current: string }) {
  return (
    <nav aria-label="Miga de pan" className="text-[11px] font-medium uppercase tracking-[0.16em] text-earth">
      <ol className="flex flex-wrap items-center gap-2">
        <li>
          <Link href="/" className="transition-colors hover:text-forest">
            Inicio
          </Link>
        </li>
        <li aria-hidden="true">/</li>
        <li>
          <Link href="/#productos" className="transition-colors hover:text-forest">
            Productos
          </Link>
        </li>
        <li aria-hidden="true">/</li>
        <li className="text-ink">{current}</li>
      </ol>
    </nav>
  )
}

export function ProductSheet({ product, phone }: { product: StoreProduct; phone: string }) {
  const soldOut = isSoldOut(product)
  const gallery = (product.images.length > 0 ? product.images : [product.image]).filter(Boolean)
  const [primary, ...rest] = gallery

  return (
    <article className="bg-linen">
      <div className="mx-auto max-w-[1200px] px-5 pt-[9.5rem] pb-20 sm:px-8 lg:px-10 lg:pt-[10.5rem] lg:pb-28">
        <Breadcrumb current={product.name} />

        <div className="mt-10 grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <figure>
              <div className="relative aspect-[4/5] overflow-hidden bg-white sm:aspect-[5/4]">
                <FillImage
                  src={primary}
                  alt={productImageAlt(product)}
                  sizes="(min-width: 1024px) 46vw, 100vw"
                  priority
                  className="object-cover"
                />
              </div>
              {product.caption ? (
                <figcaption className="mt-3 text-[10px] font-medium uppercase tracking-[0.22em] text-earth">
                  {product.caption}
                </figcaption>
              ) : null}
            </figure>
            {rest.length > 0 ? (
              <ul className="mt-4 grid grid-cols-1 gap-3">
                {rest.map((src) => (
                  <li key={src} className="relative aspect-[4/5] overflow-hidden bg-white sm:aspect-[5/4]">
                    <FillImage
                      src={src}
                      alt={GALLERY_ALTS[src] ?? productImageAlt(product)}
                      sizes="(min-width: 1024px) 46vw, 100vw"
                      className="object-cover"
                    />
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <div>
            {product.num ? <p className="text-[11px] font-medium tracking-[0.22em] text-gold">{product.num}</p> : null}
            <h1 className="mt-3 font-serif text-4xl leading-[1.02] font-medium tracking-[-0.02em] text-ink sm:text-5xl lg:text-6xl">
              {product.name}
            </h1>
            {product.eyebrow ? (
              <p className="mt-3 text-[11px] font-medium uppercase tracking-[0.18em] text-earth">{product.eyebrow}</p>
            ) : null}

            <div className="mt-6 flex items-end gap-4 border-b border-ink/10 pb-6">
              <p className="font-serif text-4xl leading-none text-ink">
                {formatCOP(product.price)}
                <span className="ml-2 font-sans text-[11px] font-medium tracking-[0.16em] text-earth">COP</span>
              </p>
              {product.size ? <p className="pb-1 text-sm text-ink/60">{product.size}</p> : null}
            </div>

            {soldOut ? <p className="mt-4 text-sm text-ink/70">Agotado</p> : null}

            {product.paragraph ? (
              <p className="mt-6 text-[15px] leading-[1.75] font-light text-ink/75">{product.paragraph}</p>
            ) : null}
            {product.note ? <p className="mt-4 font-serif text-xl leading-snug text-forest italic">{product.note}</p> : null}

            {product.specs.length > 0 ? (
              <dl className="mt-8 border-t border-ink/10">
                {product.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="grid grid-cols-1 gap-1 border-b border-ink/10 py-3 sm:grid-cols-[8.5rem_1fr] sm:gap-4"
                  >
                    <dt className="text-[10px] font-medium uppercase tracking-[0.16em] text-earth">{spec.label}</dt>
                    <dd className="text-sm leading-relaxed text-ink/80">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}

            <div className="mt-8">
              <WhatsAppButton message={product.whatsappMessage} phone={phone}>
                Pedir por WhatsApp
              </WhatsAppButton>
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}

export function KitSheet({ kit, phone }: { kit: KitContent; phone: string }) {
  const separateTotal = kitSeparateTotal(kit)
  const savings = kitSavingsAmount(kit)

  return (
    <article className="bg-linen">
      <div className="mx-auto max-w-[1200px] px-5 pt-[9.5rem] pb-20 sm:px-8 lg:px-10 lg:pt-[10.5rem] lg:pb-28">
        <Breadcrumb current={KIT_NAME} />

        <div className="mt-10 grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
          <figure>
            <div className="relative aspect-[4/5] overflow-hidden bg-white sm:aspect-[5/4]">
              <FillImage
                src={kit.image}
                alt={kitImageAlt(kit)}
                sizes="(min-width: 1024px) 46vw, 100vw"
                priority
                className="object-cover object-[center_42%]"
              />
            </div>
          </figure>

          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-gold">{kit.eyebrow}</p>
            <h1 className="mt-4 font-serif text-4xl leading-[1.02] font-medium tracking-[-0.02em] text-ink sm:text-5xl lg:text-6xl">
              {KIT_NAME}
            </h1>
            <p className="mt-3 font-serif text-3xl text-forest italic sm:text-4xl">{kit.title}</p>
            <p className="mt-3 font-serif text-2xl text-forest italic">{kit.subtitle}</p>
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
      </div>
    </article>
  )
}
