import Image from "next/image"
import { messages } from "@/lib/catalog"
import { WhatsAppButton } from "@/components/whatsapp-button"

export function OriginSection() {
  return (
    <section id="ingredientes" className="bg-white">
      <div className="mx-auto grid max-w-[1200px] items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-10 lg:py-28">
        <figure className="lg:col-span-6">
          <div className="relative aspect-[4/3] overflow-hidden bg-stone">
            <Image
              src="/images/leaf-macro-green.jpg"
              alt="Macro de una hoja verde, la materia viva detrás de la cosmética consciente UAY."
              fill
              sizes="(min-width: 1024px) 46vw, 100vw"
              className="object-cover"
            />
          </div>
          <figcaption className="mt-3 text-[10px] font-medium uppercase tracking-[0.22em] text-earth">
            Fig. 04 — Botánica
          </figcaption>
        </figure>

        <div className="lg:col-span-6">
          <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-gold">Origen y ciencia botánica</p>
          <h2 className="mt-4 font-serif text-5xl leading-[0.95] font-medium tracking-[-0.03em] text-ink sm:text-6xl">
            Cacay, <span className="text-forest italic">oro líquido.</span>
          </h2>
          <div className="mt-6 space-y-4 text-[15px] leading-[1.75] font-light text-ink/75 sm:text-base">
            <p>
              El cacay se prensa en frío para conservar su retinol natural. Esa vitamina A — tres veces más presente
              que en la rosa mosqueta — acompaña a las vitaminas E y F, omega 3 y 6, en un aceite 100% puro.
            </p>
            <p>
              No comedogénico, estimula colágeno y elastina, atenúa manchas, cicatrices, estrías y líneas de expresión,
              y devuelve luminosidad sin dejar la piel grasa. Equilibra el pH y el sebo. Tu piel no necesita filtros,
              necesita respeto.
            </p>
          </div>
        </div>
      </div>

      <div className="relative min-h-[560px] bg-forest lg:min-h-[680px]">
        <Image
          src="/images/reef-aerial-wide.jpg"
          alt="Vista aérea de un arrecife de coral en aguas turquesa, el origen del protector solar mineral UAY."
          fill
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-forest/80 via-forest/45 to-forest/10" />
        <div className="relative z-10 mx-auto flex min-h-[560px] max-w-[1200px] items-end px-5 py-14 sm:px-8 lg:min-h-[680px] lg:items-center lg:px-10 lg:py-20">
          <div className="max-w-xl text-linen">
            <Image
              src="/images/logo-white.png"
              alt=""
              width={700}
              height={700}
              className="mb-6 h-16 w-16"
            />
            <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-gold">03 · Océano</p>
            <h2 className="mt-4 font-serif text-4xl leading-[1.02] font-medium tracking-[-0.03em] sm:text-5xl lg:text-6xl">
              Una declaración de amor a tu piel y al <span className="italic">océano.</span>
            </h2>
            <p className="mt-6 text-[15px] leading-[1.75] font-light text-linen/90 sm:text-base">
              Nació del amor por el mar y la preocupación por los arrecifes de coral, guardianes vivos que sostienen
              nuestro planeta. Una declaración de amor a tu piel y al océano.
            </p>
            <div className="mt-8">
              <WhatsAppButton message={messages.solar} context="Pedido · Protector Solar Mineral FPS 70" variant="light">
                Pedir el protector
              </WhatsAppButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
