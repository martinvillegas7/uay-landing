import type { ReactNode } from "react"
import { whatsAppHref } from "@/lib/catalog"
import { cn } from "@/lib/utils"

type WhatsAppButtonProps = {
  message: string
  phone?: string
  children: ReactNode
  className?: string
  variant?: "solid" | "line" | "light"
}

const variants = {
  solid:
    "inline-flex h-11 items-center justify-center rounded-full bg-ink px-6 text-[11px] font-medium uppercase tracking-[0.16em] text-white transition-colors hover:bg-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forest",
  line: "inline-flex items-center gap-3 border-b border-ink/70 pb-1 text-[11px] font-medium uppercase tracking-[0.16em] text-ink transition-colors hover:border-forest hover:text-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forest",
  light:
    "inline-flex h-11 items-center justify-center rounded-full bg-white px-6 text-[11px] font-medium uppercase tracking-[0.16em] text-forest transition-colors hover:bg-linen focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white",
}

export function WhatsAppButton({
  message,
  phone,
  children,
  className,
  variant = "solid",
}: WhatsAppButtonProps) {
  return (
    <a
      href={whatsAppHref(message, phone)}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(variants[variant], "cursor-pointer whitespace-nowrap", className)}
    >
      {children}
    </a>
  )
}
