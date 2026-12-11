import Image from "next/image"
import { messages } from "@/lib/catalog"
import { WhatsAppButton } from "@/components/whatsapp-button"

const includes = [
  { name: "Protector Solar Mineral", when: "Día · FPS 70 · 50 ml", price: "$75.000" },
  { name: "Aceite de Cacay", when: "Noche · 100% puro · 25 ml", price: "$85.000" },
]

export function KitSection() {
  return (
    <section id="kit" className="bg-linen">
      <div className="mx-auto grid max-w-[1280px] lg:grid-cols-2">
        <figure className="relative min-h-[420px] lg:min-h-[720px]">
          <Image
            src="/images/uay-real-flatlay.jpg"
            alt="Flat lay del Kit UAY: protector solar mineral, aceite de cacay y caja sobre la bolsa de algodón."
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover object-[center_45%]"
          />
        </figure>

        <div className="px-5 py-16 sm:px-10 lg:px-16 lg:py-24">
          <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-gold">Kit UAY</p>
          <h2 className="mt-4 font-serif text-5xl leading-[0.95] font-medium tracking-[-0.03em] text-ink sm:text-6xl">
            El ritual completo.
          </h2>
          <p className="mt-3 font-serif text-3xl text-forest italic sm:text-4xl">Un regalo con propósito.</p>
          <p className="mt-6 max-w-md text-[15px] leading-[1.75] font-light text-ink/75">
            El protector mineral abre el día. El aceite de cacay cierra la noche. Juntos son un gesto entero: para ti,
            o para alguien a quien quieras cuidar con calma.
          </p>

          <ul className="mt-8 border-t border-ink/10">
            {includes.map((item) => (
              <li key={item.name} className="flex items-baseline justify-between gap-4 border-b border-ink/10 py-4">
                <span>
                  <span className="block font-serif text-[1.65rem] leading-tight text-ink sm:text-2xl">{item.name}</span>
                  <span className="mt-1 block text-[11px] font-medium uppercase tracking-[0.16em] text-earth">
                    {item.when}
                  </span>
                </span>
                <span className="shrink-0 font-serif text-xl text-ink">{item.price}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex items-end justify-between gap-4">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-earth">Los dos esenciales</p>
            <p className="font-serif text-4xl leading-none text-ink">
              $160.000
              <span className="ml-2 font-sans text-[11px] tracking-[0.14em] text-earth">COP</span>
            </p>
          </div>

          <div className="mt-8">
            <WhatsAppButton message={messages.kit} context="Kit UAY · El ritual completo">
              Pedir el ritual
            </WhatsAppButton>
          </div>
        </div>
      </div>
    </section>
  )
}
