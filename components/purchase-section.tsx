import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { faqs, messages, purchaseSteps } from "@/lib/catalog"
import { WhatsAppButton } from "@/components/whatsapp-button"

export function PurchaseSection() {
  return (
    <section id="faq" className="bg-stone">
      <div className="mx-auto grid max-w-[1200px] gap-16 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:gap-20 lg:px-10 lg:py-28">
        <div id="como-comprar">
          <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-gold">Cómo comprar</p>
          <h2 className="mt-4 font-serif text-5xl leading-[0.95] font-medium tracking-[-0.03em] text-ink sm:text-6xl">
            ¿Qué necesita
            <br />
            tu piel <span className="text-forest italic">hoy?</span>
          </h2>
          <ol className="mt-10">
            {purchaseSteps.map((step) => (
              <li key={step.num} className="grid grid-cols-[3rem_1fr] gap-4 border-t border-ink/10 py-5">
                <span className="pt-1 text-[11px] font-medium tracking-[0.18em] text-gold">{step.num}</span>
                <span>
                  <span className="block font-serif text-2xl text-ink">{step.title}</span>
                  <span className="mt-2 block text-sm leading-relaxed text-ink/70">{step.text}</span>
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-2 border border-ink/10 bg-white px-5 py-4 text-sm leading-relaxed text-ink/75">
            Pagos por transferencia, Nequi, Daviplata y contra entrega en ciudades seleccionadas. Envíos a toda
            Colombia.
          </p>
          <div className="mt-8">
            <WhatsAppButton message={messages.advice} context="Asesoría personalizada">
              Escribir por WhatsApp
            </WhatsAppButton>
          </div>
        </div>

        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-gold">FAQ</p>
          <h2 className="mt-4 font-serif text-4xl leading-tight font-medium tracking-[-0.02em] text-ink sm:text-5xl">
            Preguntas frecuentes
          </h2>
          <Accordion type="single" collapsible className="mt-8 border-t border-ink/15">
            {faqs.map((faq, index) => (
              <AccordionItem key={faq.question} value={`faq-${index}`} className="border-ink/15">
                <AccordionTrigger className="py-5 font-serif text-xl leading-snug font-medium text-ink hover:no-underline">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="pb-5 text-sm leading-[1.7] text-ink/70">{faq.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  )
}
