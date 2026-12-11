"use client"

import type { ReactNode } from "react"
import { openWhatsApp } from "@/lib/catalog"
import { cn } from "@/lib/utils"

type WhatsAppButtonProps = {
  message: string
  context: string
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
  context,
  children,
  className,
  variant = "solid",
}: WhatsAppButtonProps) {
  return (
    <button
      type="button"
      className={cn(variants[variant], "cursor-pointer whitespace-nowrap", className)}
      aria-haspopup="dialog"
      onClick={() => openWhatsApp({ message, context })}
    >
      {children}
    </button>
  )
}
