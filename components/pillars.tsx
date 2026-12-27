import type { PillarItem } from "@/lib/types"

export function Pillars({ items }: { items: PillarItem[] }) {
  return (
    <section aria-labelledby="pilares-uay" className="border-y border-ink/10 bg-white">
      <h2 id="pilares-uay" className="sr-only">
        Pilares UAY
      </h2>
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((pillar) => (
          <article
            key={pillar.num + pillar.title}
            className="border-b border-ink/10 px-6 py-8 last:border-b-0 sm:border-r sm:[&:nth-child(2n)]:border-r-0 lg:border-b-0 lg:px-8 lg:py-10 lg:[&:nth-child(2n)]:border-r lg:last:border-r-0"
          >
            <p className="text-[11px] font-medium tracking-[0.22em] text-gold">{pillar.num}</p>
            <h3 className="mt-3 font-serif text-[1.7rem] leading-tight font-medium tracking-[-0.02em] text-ink">{pillar.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-ink/70">{pillar.text}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
