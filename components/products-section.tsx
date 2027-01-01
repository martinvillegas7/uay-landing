import Link from "next/link"
import type { StoreProduct } from "@/lib/types"
import { formatCOP } from "@/lib/format"
import { productPath } from "@/lib/product-pages"
import { FillImage } from "@/components/fill-image"
import { WhatsAppButton } from "@/components/whatsapp-button"

export function ProductsSection({
  products,
  phone,
  eyebrow,
  title,
  titleAccent,
  intro,
  advice,
  adviceMessage,
}: {
  products: StoreProduct[]
  phone: string
  eyebrow: string
  title: string
  titleAccent: string
  intro: string
  advice: string
  adviceMessage: string
}) {
  return (
    <section id="productos" className="bg-linen">
      <div className="mx-auto max-w-[1200px] px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
        <div className="max-w-2xl">
          <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-gold">{eyebrow}</p>
          <h2 className="mt-4 font-serif text-5xl leading-[0.95] font-medium tracking-[-0.03em] text-ink sm:text-6xl lg:text-7xl">
            {title}
            <br />
            <span className="text-forest italic">{titleAccent}</span>
          </h2>
          <p className="mt-6 max-w-xl text-[15px] leading-[1.75] font-light text-ink/75 sm:text-base">{intro}</p>
        </div>

        <div className="mt-16 flex flex-col gap-20 lg:mt-24 lg:gap-28">
          {products.map((product, index) => {
            const reversed = index % 2 === 1
            return (
              <article key={product.id} className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
                <figure className={reversed ? "lg:order-2" : undefined}>
                  <Link href={productPath(product.slug)} className="block">
                    <div className="relative aspect-[4/5] overflow-hidden bg-white sm:aspect-[5/4]">
                      <FillImage
                        src={product.image}
                        alt={product.imageAlt || `${product.name} de UAY Sabiduría Ancestral`}
                        sizes="(min-width: 1024px) 46vw, 100vw"
                        className="object-cover"
                      />
                    </div>
                  </Link>
                  <figcaption className="mt-3 text-[10px] font-medium uppercase tracking-[0.22em] text-earth">{product.caption}</figcaption>
                </figure>

                <div>
                  <p className="text-[11px] font-medium tracking-[0.22em] text-gold">{product.num}</p>
                  <h3 className="mt-3 font-serif text-4xl leading-[1.02] font-medium tracking-[-0.02em] text-ink sm:text-5xl">
                    <Link href={productPath(product.slug)} className="transition-colors hover:text-forest">
                      {product.shortName || product.name}
                    </Link>
                  </h3>
                  <p className="mt-3 text-[11px] font-medium uppercase tracking-[0.18em] text-earth">{product.eyebrow}</p>

                  <div className="mt-6 flex items-end gap-4 border-b border-ink/10 pb-6">
                    <p className="font-serif text-4xl leading-none text-ink">
                      {formatCOP(product.price)}
                      <span className="ml-2 font-sans text-[11px] font-medium tracking-[0.16em] text-earth">COP</span>
                    </p>
                    <p className="pb-1 text-sm text-ink/60">{product.size}</p>
                  </div>

                  {product.paragraph ? (
                    <p className="mt-6 text-[15px] leading-[1.75] font-light text-ink/75">{product.paragraph}</p>
                  ) : null}
                  {product.note ? <p className="mt-4 font-serif text-xl leading-snug text-forest italic">{product.note}</p> : null}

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

                  <div className="mt-8">
                    <WhatsAppButton message={product.whatsappMessage} phone={phone}>
                      Pedir por WhatsApp
                    </WhatsAppButton>
                  </div>
                </div>
              </article>
            )
          })}
        </div>

        <p className="mt-16 max-w-xl text-sm leading-relaxed text-ink/65">{advice}</p>
        <div className="mt-4">
          <WhatsAppButton message={adviceMessage} phone={phone} variant="line">
            Asesoría por WhatsApp
          </WhatsAppButton>
        </div>
      </div>
    </section>
  )
}
