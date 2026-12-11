import Image from "next/image"
import { messages } from "@/lib/catalog"
import { WhatsAppButton } from "@/components/whatsapp-button"

export function Hero() {
  return (
    <section id="inicio" className="bg-white pt-[8.25rem] lg:pt-[9rem]">
      <div className="mx-auto grid max-w-[1280px] items-center gap-12 px-5 pt-8 pb-16 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:px-10 lg:pt-12 lg:pb-20">
        <div className="lg:col-span-5 lg:pr-4">
          <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-gold">
            Cosmética consciente · Colombia
          </p>
          <h1 className="mt-5 font-serif text-[3.35rem] leading-[0.9] font-medium tracking-[-0.03em] text-ink sm:text-7xl lg:text-[5.35rem]">
            Vuelve
            <br />
            a la <span className="text-forest italic">raíz.</span>
          </h1>
          <p className="mt-7 max-w-[34rem] text-[15px] leading-[1.75] font-light text-ink/75 sm:text-base">
            Protector solar mineral y aceite de cacay prensado en frío. Menos pasos, más intención: un ritual simple
            para una piel que sólo necesita respeto.
          </p>

          <div className="mt-9 flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-8">
            <a
              href="#productos"
              className="inline-flex h-11 items-center justify-center rounded-full bg-ink px-6 text-[11px] font-medium uppercase tracking-[0.16em] text-white transition-colors hover:bg-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forest"
            >
              Ver los esenciales
            </a>
            <WhatsAppButton message={messages.advice} context="Asesoría personalizada" variant="line">
              Asesoría por WhatsApp
            </WhatsAppButton>
          </div>

          <dl className="mt-12 grid max-w-md grid-cols-2 gap-6 border-t border-ink/10 pt-6">
            <div>
              <dt className="text-[10px] font-medium uppercase tracking-[0.2em] text-earth">Nº 01</dt>
              <dd className="mt-2 font-serif text-xl text-ink">Aceite de Cacay</dd>
            </div>
            <div>
              <dt className="text-[10px] font-medium uppercase tracking-[0.2em] text-earth">Nº 02</dt>
              <dd className="mt-2 font-serif text-xl text-ink">Protector Solar Mineral</dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-7">
          <div className="relative">
            <div className="relative aspect-[4/5] overflow-hidden bg-stone sm:aspect-[5/4] lg:aspect-[6/5]">
              <Image
                src="/images/uay-real-aceite-caja.jpg"
                alt="Aceite de Cacay UAY en frasco ámbar con gotero y su caja verde de folio dorado."
                fill
                priority
                sizes="(min-width: 1024px) 58vw, 100vw"
                className="object-cover object-[center_35%]"
              />
            </div>

            <div className="absolute bottom-5 left-3 w-[42%] max-w-[220px] border-[6px] border-white shadow-[0_18px_40px_rgba(20,20,20,0.12)] sm:left-6 lg:-left-8 lg:bottom-8 lg:max-w-[240px]">
              <div className="relative aspect-square bg-linen">
                <Image
                  src="/images/uay-real-flatlay.jpg"
                  alt="Kit UAY: protector solar mineral y aceite de cacay sobre la bolsa de algodón."
                  fill
                  sizes="240px"
                  className="object-cover object-[center_55%]"
                />
              </div>
            </div>
          </div>

          <p className="mt-4 text-right text-[10px] font-medium uppercase tracking-[0.22em] text-earth">
            Fig. 01 — Oro líquido
          </p>
        </div>
      </div>
    </section>
  )
}
