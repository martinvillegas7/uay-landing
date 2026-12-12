"use client";

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";

/** Bottom sheet on mobile, centered dialog on desktop. */
export default function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  width = "max-w-3xl",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  width?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center sm:p-6 bg-black/40" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={"bg-white w-full " + width + " max-h-[94vh] sm:max-h-[90vh] rounded-t-3xl sm:rounded-2xl shadow-xl flex flex-col"}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-5 sm:px-7 pt-5 sm:pt-6 pb-4 border-b border-stone">
          <div className="min-w-0">
            <h2 className="font-serif text-[24px] sm:text-[28px] leading-tight">{title}</h2>
            {subtitle && <div className="text-sm text-taupe mt-1">{subtitle}</div>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 w-10 h-10 -mr-2 flex items-center justify-center rounded-full text-taupe hover:text-foreground hover:bg-sand"
            aria-label="Cerrar"
          >
            <X size={20} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-5">{children}</div>
        {footer && <div className="px-5 sm:px-7 py-4 border-t border-stone bg-sand/40 rounded-b-2xl">{footer}</div>}
      </div>
    </div>
  );
}
