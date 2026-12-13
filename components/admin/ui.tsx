"use client";

import { useEffect, type ReactNode, type InputHTMLAttributes, type TextareaHTMLAttributes } from "react";

export const inputClass =
  "w-full px-3.5 py-2.5 rounded-xl border border-stone bg-white text-[14.5px] focus:outline-none focus:ring-2 focus:ring-taupe/25 focus:border-taupe transition-colors disabled:opacity-60";

export function Field({
  label,
  hint,
  children,
  className = "",
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="block text-[13px] font-semibold text-foreground mb-1.5">{label}</span>
      {children}
      {hint && <span className="block text-xs text-taupe mt-1">{hint}</span>}
    </label>
  );
}

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${inputClass} ${props.className ?? ""}`} />;
}

export function TextArea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea rows={3} {...props} className={`${inputClass} resize-y ${props.className ?? ""}`} />;
}

export function Toggle({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="inline-flex items-center gap-2.5 text-[13.5px] font-semibold disabled:opacity-50"
    >
      <span
        className={`relative w-10 h-6 rounded-full transition-colors ${checked ? "bg-charcoal" : "bg-stone"}`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-4" : ""}`}
        />
      </span>
      {label && <span>{label}</span>}
    </button>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`bg-white border border-stone rounded-2xl ${className}`}>{children}</div>;
}

export function Button({
  variant = "primary",
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "outline" | "ghost" | "danger" }) {
  const styles = {
    primary: "bg-charcoal text-white hover:bg-black",
    outline: "border border-stone bg-white text-foreground hover:bg-sand",
    ghost: "text-taupe hover:text-foreground hover:bg-sand",
    danger: "bg-red-600 text-white hover:bg-red-700",
  }[variant];
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-4.5 py-2.5 text-[13.5px] font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${styles} ${className}`}
    />
  );
}

export function StockBadge({ stock, threshold, isAvailable }: { stock: number; threshold: number; isAvailable: boolean }) {
  if (!isAvailable)
    return <span className="inline-flex px-2.5 py-1 rounded-full text-[11.5px] font-bold bg-stone text-taupe">No disponible</span>;
  if (stock <= 0)
    return <span className="inline-flex px-2.5 py-1 rounded-full text-[11.5px] font-bold bg-red-50 text-red-700 border border-red-200">Agotado</span>;
  if (stock <= threshold)
    return <span className="inline-flex px-2.5 py-1 rounded-full text-[11.5px] font-bold bg-amber-50 text-amber-800 border border-amber-200">Stock bajo · {stock}</span>;
  return <span className="inline-flex px-2.5 py-1 rounded-full text-[11.5px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">{stock} en stock</span>;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Eliminar",
  busyLabel = "Eliminando...",
  busy,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  busyLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCancel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onCancel]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40" onClick={onCancel}>
      <div
        role="alertdialog"
        aria-modal="true"
        className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="font-serif text-2xl mb-2">{title}</h3>
        {description && <p className="text-sm text-taupe mb-6">{description}</p>}
        <div className="flex justify-end gap-2.5">
          <Button variant="outline" onClick={onCancel} disabled={busy}>
            Cancelar
          </Button>
          <Button variant="danger" onClick={onConfirm} disabled={busy}>
            {busy ? busyLabel : confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

export function ListEditor({
  label,
  items,
  onChange,
  placeholder,
}: {
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
  placeholder?: string;
}) {
  return (
    <div>
      <span className="block text-[13px] font-semibold mb-1.5">{label}</span>
      <div className="space-y-2">
        {items.map((item, idx) => (
          <div key={idx} className="flex gap-2">
            <TextInput
              value={item}
              placeholder={placeholder}
              onChange={(e) => {
                const next = [...items];
                next[idx] = e.target.value;
                onChange(next);
              }}
            />
            <button
              type="button"
              onClick={() => onChange(items.filter((_, i) => i !== idx))}
              className="shrink-0 w-10 h-10 mt-0.5 rounded-xl border border-stone text-taupe hover:text-red-600 hover:border-red-200"
              aria-label="Quitar"
            >
              ×
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => onChange([...items, ""])}
          className="text-[13px] font-bold text-taupe hover:text-foreground"
        >
          + Agregar
        </button>
      </div>
    </div>
  );
}

export async function apiFetch<T = unknown>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: init?.body instanceof FormData ? init?.headers : { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  if (res.status === 401) {
    window.location.href = "/admin/login";
    throw new Error("Tu sesión expiró. Vuelve a iniciar sesión.");
  }
  const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string } & T;
  if (!res.ok || data.ok === false) throw new Error(data.error || "Ocurrió un error. Intenta de nuevo.");
  return data;
}
