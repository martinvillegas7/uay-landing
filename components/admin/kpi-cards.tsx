import type { ReactNode } from "react";

export interface KpiCard {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  /** Tailwind border color class, e.g. "border-[#7C9A82]" */
  border: string;
  /** Tailwind bg color class for the top accent stripe */
  accent: string;
  warn?: boolean;
}

/** Summary cards with the thick colored accent border used across the admin. */
export default function KpiCards({ cards, compact = false, className = "" }: { cards: KpiCard[]; compact?: boolean; className?: string }) {
  return (
    <div className={"grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 " + className}>
      {cards.map((c) => (
        <div
          key={c.label}
          className={
            "relative overflow-hidden bg-white border-2 rounded-2xl shadow-[0_1px_2px_rgba(28,27,25,0.04)] " +
            (compact ? "p-4 pt-5" : "p-4 pt-5 sm:p-5 sm:pt-6") +
            " " +
            c.border
          }
        >
          <span aria-hidden="true" className={"absolute inset-x-0 top-0 h-1.5 " + c.accent} />
          <p className="text-[11px] sm:text-xs tracking-[0.12em] uppercase text-taupe font-bold">{c.label}</p>
          <p
            className={
              "font-serif mt-1.5 leading-none break-words " +
              (compact ? "text-[22px] sm:text-[28px]" : "text-[24px] sm:text-[34px]") +
              (c.warn ? " text-amber-800" : "")
            }
          >
            {c.value}
          </p>
          {c.sub && <p className="text-xs text-taupe mt-2">{c.sub}</p>}
        </div>
      ))}
    </div>
  );
}
