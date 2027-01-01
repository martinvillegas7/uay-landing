import type { RitualContent } from "@/lib/types"
import { FillImage } from "@/components/fill-image"

export function RitualSection({ ritual }: { ritual: RitualContent }) {
  return (
    <section id="ritual" className="bg-white">
      <div className="mx-auto max-w-[1200px] px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
        <div className="max-w-3xl">
          <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-gold">{ritual.eyebrow}</p>
          <h2 className="mt-4 font-serif text-5xl leading-[0.95] font-medium tracking-[-0.03em] text-ink sm:text-6xl lg:text-[4.5rem]">
            {ritual.title}
            <br />
            {ritual.titleMiddle} <span className="text-forest italic">{ritual.titleAccent}</span>
          </h2>
        </div>

        <div className="mt-14 grid gap-px border border-ink/10 bg-ink/10 sm:grid-cols-2">
          {ritual.steps.map((step) => (
            <article key={step.num + step.when} className="bg-white px-6 py-10 sm:px-10 sm:py-12">
              <p className="text-[11px] font-medium tracking-[0.22em] text-gold">{step.num}</p>
              <p className="mt-6 text-[11px] font-medium uppercase tracking-[0.2em] text-earth">{step.when}</p>
              <h3 className="mt-2 font-serif text-4xl leading-tight font-medium tracking-[-0.02em] text-ink">{step.title}</h3>
              <p className="mt-5 max-w-md text-[15px] leading-[1.75] font-light text-ink/75">{step.text}</p>
            </article>
          ))}
        </div>
      </div>

      {ritual.gallery?.length ? (
        <div className="mx-auto grid max-w-[1200px] gap-4 px-5 pb-10 sm:grid-cols-3 sm:px-8 lg:px-10">
          {ritual.gallery.map((item) => (
            <figure key={item.src} className="relative aspect-[4/5] overflow-hidden bg-stone">
              <FillImage src={item.src} alt={item.alt} sizes="(min-width: 640px) 30vw, 100vw" className="object-cover" />
            </figure>
          ))}
        </div>
      ) : null}

      <figure className="relative">
        <div className="relative h-[52vw] min-h-[280px] max-h-[560px] overflow-hidden bg-forest">
          <FillImage
            src={ritual.image}
            alt={ritual.imageAlt}
            sizes="100vw"
            className="object-cover object-[center_35%]"
          />
        </div>
        <figcaption className="mx-auto flex max-w-[1200px] items-baseline justify-between gap-6 px-5 py-4 sm:px-8 lg:px-10">
          <p className="font-serif text-lg text-forest italic sm:text-xl">{ritual.closing}</p>
          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-earth">{ritual.caption}</p>
        </figcaption>
      </figure>
    </section>
  )
}
