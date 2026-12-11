"use client"

import { useEffect, useState } from "react"
import { ArrowUpRight } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { WHATSAPP_EVENT, WHATSAPP_LINES, messages, whatsAppHref, type WhatsAppDetail } from "@/lib/catalog"

export function WhatsAppModal() {
  const [open, setOpen] = useState(false)
  const [detail, setDetail] = useState<WhatsAppDetail>({
    message: messages.advice,
    context: "Asesoría personalizada",
  })

  useEffect(() => {
    const handleOpen = (event: Event) => {
      const custom = event as CustomEvent<WhatsAppDetail>
      if (custom.detail?.message) {
        setDetail(custom.detail)
      }
      setOpen(true)
    }

    window.addEventListener(WHATSAPP_EVENT, handleOpen)
    return () => window.removeEventListener(WHATSAPP_EVENT, handleOpen)
  }, [])

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] gap-0 overflow-y-auto rounded-none border border-ink/10 bg-white p-0 shadow-[0_30px_80px_rgba(27,48,34,0.16)] sm:max-w-[460px]">
        <div className="border-b border-ink/10 px-7 pt-7 pb-6 pr-14">
          <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-gold">WhatsApp</p>
          <DialogTitle className="mt-3 font-serif text-[2.35rem] leading-none font-medium tracking-[-0.02em] text-ink">
            Elige una línea
          </DialogTitle>
          <DialogDescription className="mt-3 text-sm leading-relaxed text-ink/70">
            {detail.context}. El mensaje queda listo: solo eliges con quién hablar.
          </DialogDescription>
        </div>

        <div className="bg-linen px-7 py-5">
          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-earth">Mensaje</p>
          <p className="mt-2 font-serif text-[1.35rem] leading-snug font-medium text-forest italic">
            {detail.message}
          </p>
        </div>

        <div className="flex flex-col gap-3 px-7 py-6">
          {WHATSAPP_LINES.map((line) => (
            <a
              key={line.id}
              href={whatsAppHref(line.phone, detail.message)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="group flex items-center justify-between gap-4 border border-ink/12 px-4 py-4 transition-colors hover:border-forest hover:bg-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            >
              <span>
                <span className="block text-[10px] font-medium uppercase tracking-[0.18em] text-earth transition-colors group-hover:text-gold">
                  {line.label}
                </span>
                <span className="mt-1 block font-serif text-[1.7rem] leading-none text-ink transition-colors group-hover:text-linen">
                  {line.display}
                </span>
              </span>
              <ArrowUpRight className="size-4 shrink-0 text-ink/50 transition-colors group-hover:text-gold" />
            </a>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}
