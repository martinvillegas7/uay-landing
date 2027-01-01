import Image from "next/image"
import type { OriginContent } from "@/lib/types"
import { FillImage } from "@/components/fill-image"
import { WhatsAppButton } from "@/components/whatsapp-button"

export function OriginSection({ origin, phone }: { origin: OriginContent; phone: string }) {
  return (
    <section id="ingredientes" className="bg-white">
      <div className="mx-auto grid max-w-[1200px] items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-10 lg:py-28">
        <figure className="lg:col-span-6">
          <div className="relative aspect-[4/3] overflow-hidden bg-stone">
            <FillImage src={origin.image} alt={origin.imageAlt} sizes="(min-width: 1024px) 46vw, 100vw" className="object-cover" />
          </div>
          <figcaption className="mt-3 text-[10px] font-medium uppercase tracking-[0.22em] text-earth">{origin.caption}</figcaption>
        </figure>

        <div className="lg:col-span-6">
          <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-gold">{origin.eyebrow}</p>
          <h2 className="mt-4 font-serif text-5xl leading-[0.95] font-medium tracking-[-0.03em] text-ink sm:text-6xl">
            {origin.title} <span className="text-forest italic">{origin.titleAccent}</span>
          </h2>
          <div className="mt-6 space-y-4 text-[15px] leading-[1.75] font-light text-ink/75 sm:text-base">
            {origin.paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 40)}>{paragraph}</p>
            ))}
          </div>
        </div>
      </div>

      <div className="relative min-h-[560px] bg-forest lg:min-h-[680px]">
        <FillImage
          src={origin.reefImage}
          alt={origin.reefImageAlt}
          sizes="100vw"
          className="object-cover object-[78%_center] lg:object-[32%_center]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest/85 via-forest/50 to-forest/20 lg:bg-gradient-to-l lg:from-forest/88 lg:via-forest/50 lg:to-transparent" />
        <div className="relative z-10 mx-auto flex min-h-[560px] max-w-[1200px] items-end px-5 py-14 sm:px-8 lg:min-h-[680px] lg:items-center lg:justify-end lg:px-10 lg:py-20">
          <div className="max-w-xl text-linen">
            <Image src="/images/logo-white.png" alt="" width={700} height={700} sizes="64px" className="mb-6 h-16 w-16" />
            <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-gold">{origin.reefEyebrow}</p>
            <h2 className="mt-4 font-serif text-4xl leading-[1.02] font-medium tracking-[-0.03em] sm:text-5xl lg:text-6xl">
              {origin.reefTitle} <span className="italic">{origin.reefTitleAccent}</span>
            </h2>
            <p className="mt-6 text-[15px] leading-[1.75] font-light text-linen/90 sm:text-base">{origin.reefText}</p>
            <div className="mt-8">
              <WhatsAppButton message={origin.reefMessage} phone={phone} variant="light">
                {origin.reefCta}
              </WhatsAppButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
