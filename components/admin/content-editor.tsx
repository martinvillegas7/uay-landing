"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { SiteContent, SiteContentKey } from "@/lib/types";
import { Button, Card, Field, TextArea, TextInput, apiFetch } from "@/components/admin/ui";
import ImageField from "@/components/admin/image-field";

type Tab = SiteContentKey;

const TABS: { key: Tab; label: string }[] = [
  { key: "general", label: "General" },
  { key: "hero", label: "Hero" },
  { key: "pillars", label: "Pilares" },
  { key: "ritual", label: "El Ritual" },
  { key: "origin", label: "Origen y Arrecife" },
  { key: "kit", label: "Kit UAY" },
  { key: "how_to_buy", label: "Cómo comprar" },
  { key: "faq", label: "FAQ" },
  { key: "footer", label: "Footer" },
];

function moveItem<T>(arr: T[], from: number, to: number): T[] {
  if (to < 0 || to >= arr.length) return arr;
  const next = [...arr];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

function SaveBar({
  contentKey,
  saving,
  onSave,
}: {
  contentKey: SiteContentKey;
  saving: string | null;
  onSave: (key: SiteContentKey) => void;
}) {
  return (
    <div className="flex justify-end pt-2">
      <Button onClick={() => onSave(contentKey)} disabled={saving !== null} className="min-w-[170px]">
        {saving === contentKey ? "Guardando..." : "Guardar y publicar"}
      </Button>
    </div>
  );
}

function ItemActions({ idx, total, onMove, onDelete }: { idx: number; total: number; onMove: (to: number) => void; onDelete: () => void }) {
  return (
    <div className="flex gap-1">
      <button type="button" onClick={() => onMove(idx - 1)} disabled={idx === 0} className="rounded-lg p-1.5 hover:bg-linen disabled:opacity-30" aria-label="Subir">
        <ArrowUp size={15} />
      </button>
      <button type="button" onClick={() => onMove(idx + 1)} disabled={idx === total - 1} className="rounded-lg p-1.5 hover:bg-linen disabled:opacity-30" aria-label="Bajar">
        <ArrowDown size={15} />
      </button>
      <button type="button" onClick={onDelete} className="rounded-lg p-1.5 text-red-600 hover:bg-red-50" aria-label="Eliminar">
        <Trash2 size={15} />
      </button>
    </div>
  );
}

export default function ContentEditor({ initial }: { initial: SiteContent }) {
  const [tab, setTab] = useState<Tab>("general");
  const [c, setC] = useState<SiteContent>(initial);
  const [saving, setSaving] = useState<string | null>(null);

  const patch = <K extends SiteContentKey>(key: K, value: Partial<SiteContent[K]>) =>
    setC((prev) => ({ ...prev, [key]: { ...prev[key], ...value } }));

  const save = async (key: SiteContentKey) => {
    setSaving(key);
    try {
      const res = await apiFetch<{ value: SiteContent[typeof key] }>(`/api/admin/content/${key}`, {
        method: "PUT",
        body: JSON.stringify(c[key]),
      });
      setC((prev) => ({ ...prev, [key]: res.value }));
      toast.success("Guardado. Ya se ve en la landing.");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(null);
    }
  };

  const g = c.general;

  return (
    <div className="space-y-5">
      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`rounded-full border px-4 py-2 text-[13.5px] font-semibold whitespace-nowrap transition-colors ${
              tab === t.key ? "border-forest bg-forest text-linen" : "border-stone bg-white text-taupe hover:text-forest"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "general" && (
        <Card className="space-y-4 p-5 sm:p-6">
          <h2 className="font-serif text-xl text-forest">Contacto y anuncio</h2>
          <p className="text-sm text-taupe">Una sola línea de WhatsApp. No agregues otro número.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Anuncio (antes del punto)">
              <TextInput value={g.announcementHighlight} onChange={(e) => patch("general", { announcementHighlight: e.target.value })} />
            </Field>
            <Field label="Anuncio (después del punto)">
              <TextInput value={g.announcementRest} onChange={(e) => patch("general", { announcementRest: e.target.value })} />
            </Field>
            <Field label="WhatsApp" hint="Solo dígitos con indicativo. Línea directa: 573113218772">
              <TextInput inputMode="numeric" value={g.whatsappNumber} onChange={(e) => patch("general", { whatsappNumber: e.target.value.replace(/\D/g, "") })} />
            </Field>
            <Field label="WhatsApp como se muestra">
              <TextInput value={g.whatsappDisplay} onChange={(e) => patch("general", { whatsappDisplay: e.target.value })} />
            </Field>
            <Field label="Instagram" hint="Sin @. Se publica como @usuario.">
              <TextInput value={g.instagramHandle} onChange={(e) => patch("general", { instagramHandle: e.target.value.replace(/^@/, "") })} />
            </Field>
            <Field label="URL de Instagram">
              <TextInput value={g.instagramUrl} onChange={(e) => patch("general", { instagramUrl: e.target.value })} />
            </Field>
            <Field label="Beacons" className="sm:col-span-2">
              <TextInput value={g.beaconsUrl} onChange={(e) => patch("general", { beaconsUrl: e.target.value })} />
            </Field>
            <Field label="Mensaje de pedido">
              <TextArea value={g.orderMessage} onChange={(e) => patch("general", { orderMessage: e.target.value })} />
            </Field>
            <Field label="Mensaje de asesoría">
              <TextArea value={g.adviceMessage} onChange={(e) => patch("general", { adviceMessage: e.target.value })} />
            </Field>
          </div>
          <h3 className="pt-2 font-serif text-lg text-forest">Encabezado de Los esenciales</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Antetítulo">
              <TextInput value={g.essentialsEyebrow} onChange={(e) => patch("general", { essentialsEyebrow: e.target.value })} />
            </Field>
            <Field label="Cierre de la sección">
              <TextInput value={g.essentialsAdvice} onChange={(e) => patch("general", { essentialsAdvice: e.target.value })} />
            </Field>
            <Field label="Título">
              <TextInput value={g.essentialsTitle} onChange={(e) => patch("general", { essentialsTitle: e.target.value })} />
            </Field>
            <Field label="Título en cursiva">
              <TextInput value={g.essentialsTitleAccent} onChange={(e) => patch("general", { essentialsTitleAccent: e.target.value })} />
            </Field>
            <Field label="Introducción" className="sm:col-span-2">
              <TextArea value={g.essentialsIntro} onChange={(e) => patch("general", { essentialsIntro: e.target.value })} />
            </Field>
          </div>
          <SaveBar saving={saving} onSave={save} contentKey="general" />
        </Card>
      )}

      {tab === "hero" && (
        <Card className="space-y-4 p-5 sm:p-6">
          <h2 className="font-serif text-xl text-forest">Hero</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Antetítulo" className="sm:col-span-2">
              <TextInput value={c.hero.eyebrow} onChange={(e) => patch("hero", { eyebrow: e.target.value })} />
            </Field>
            <Field label="Título, primera línea">
              <TextInput value={c.hero.titleLine1} onChange={(e) => patch("hero", { titleLine1: e.target.value })} />
            </Field>
            <Field label="Segunda línea, antes de la cursiva">
              <TextInput value={c.hero.titleBefore} onChange={(e) => patch("hero", { titleBefore: e.target.value })} />
            </Field>
            <Field label="Palabra en cursiva">
              <TextInput value={c.hero.titleAccent} onChange={(e) => patch("hero", { titleAccent: e.target.value })} />
            </Field>
            <Field label="Botón principal">
              <TextInput value={c.hero.primaryCta} onChange={(e) => patch("hero", { primaryCta: e.target.value })} />
            </Field>
            <Field label="Enlace del botón" hint="Ej. #productos">
              <TextInput value={c.hero.primaryHref} onChange={(e) => patch("hero", { primaryHref: e.target.value })} />
            </Field>
            <Field label="Botón de WhatsApp">
              <TextInput value={c.hero.secondaryCta} onChange={(e) => patch("hero", { secondaryCta: e.target.value })} />
            </Field>
            <Field label="Pie de foto">
              <TextInput value={c.hero.caption} onChange={(e) => patch("hero", { caption: e.target.value })} />
            </Field>
            <Field label="Subtítulo" className="sm:col-span-2">
              <TextArea value={c.hero.subtitle} onChange={(e) => patch("hero", { subtitle: e.target.value })} />
            </Field>
            <Field label="Mensaje de asesoría" className="sm:col-span-2">
              <TextArea value={c.hero.secondaryMessage} onChange={(e) => patch("hero", { secondaryMessage: e.target.value })} />
            </Field>
            <Field label="Ficha 1, etiqueta">
              <TextInput value={c.hero.item1Label} onChange={(e) => patch("hero", { item1Label: e.target.value })} />
            </Field>
            <Field label="Ficha 1, nombre">
              <TextInput value={c.hero.item1Name} onChange={(e) => patch("hero", { item1Name: e.target.value })} />
            </Field>
            <Field label="Ficha 2, etiqueta">
              <TextInput value={c.hero.item2Label} onChange={(e) => patch("hero", { item2Label: e.target.value })} />
            </Field>
            <Field label="Ficha 2, nombre">
              <TextInput value={c.hero.item2Name} onChange={(e) => patch("hero", { item2Name: e.target.value })} />
            </Field>
          </div>
          <ImageField label="Foto principal" value={c.hero.image} onChange={(image) => patch("hero", { image })} />
          <Field label="Texto alternativo">
            <TextInput value={c.hero.imageAlt} onChange={(e) => patch("hero", { imageAlt: e.target.value })} />
          </Field>
          <ImageField label="Foto superpuesta" value={c.hero.insetImage} onChange={(insetImage) => patch("hero", { insetImage })} />
          <Field label="Texto alternativo de la foto superpuesta">
            <TextInput value={c.hero.insetImageAlt} onChange={(e) => patch("hero", { insetImageAlt: e.target.value })} />
          </Field>
          <SaveBar saving={saving} onSave={save} contentKey="hero" />
        </Card>
      )}

      {tab === "pillars" && (
        <Card className="space-y-4 p-5 sm:p-6">
          <h2 className="font-serif text-xl text-forest">Pilares</h2>
          {c.pillars.items.map((item, idx) => (
            <div key={idx} className="space-y-3 rounded-xl border border-stone p-4">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold tracking-[0.16em] text-[#D6B980] uppercase">Pilar {idx + 1}</p>
                <ItemActions
                  idx={idx}
                  total={c.pillars.items.length}
                  onMove={(to) => patch("pillars", { items: moveItem(c.pillars.items, idx, to) })}
                  onDelete={() => patch("pillars", { items: c.pillars.items.filter((_, i) => i !== idx) })}
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-[5rem_1fr]">
                <TextInput value={item.num} onChange={(e) => patch("pillars", { items: c.pillars.items.map((row, i) => (i === idx ? { ...row, num: e.target.value } : row)) })} />
                <TextInput value={item.title} onChange={(e) => patch("pillars", { items: c.pillars.items.map((row, i) => (i === idx ? { ...row, title: e.target.value } : row)) })} />
              </div>
              <TextArea value={item.text} onChange={(e) => patch("pillars", { items: c.pillars.items.map((row, i) => (i === idx ? { ...row, text: e.target.value } : row)) })} />
            </div>
          ))}
          <button type="button" onClick={() => patch("pillars", { items: [...c.pillars.items, { num: "0" + (c.pillars.items.length + 1), title: "", text: "" }] })} className="inline-flex items-center gap-1 text-[13px] font-bold text-taupe hover:text-forest">
            <Plus size={14} /> Agregar pilar
          </button>
          <SaveBar saving={saving} onSave={save} contentKey="pillars" />
        </Card>
      )}

      {tab === "ritual" && (
        <Card className="space-y-4 p-5 sm:p-6">
          <h2 className="font-serif text-xl text-forest">El Ritual</h2>
          <p className="text-sm text-taupe">Mañana y noche. El título se lee en dos líneas: la última palabra va en cursiva.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Antetítulo">
              <TextInput value={c.ritual.eyebrow} onChange={(e) => patch("ritual", { eyebrow: e.target.value })} />
            </Field>
            <Field label="Cierre">
              <TextInput value={c.ritual.closing} onChange={(e) => patch("ritual", { closing: e.target.value })} />
            </Field>
            <Field label="Título">
              <TextInput value={c.ritual.title} onChange={(e) => patch("ritual", { title: e.target.value })} />
            </Field>
            <Field label="Segunda línea">
              <TextInput value={c.ritual.titleMiddle} onChange={(e) => patch("ritual", { titleMiddle: e.target.value })} />
            </Field>
            <Field label="Palabra en cursiva">
              <TextInput value={c.ritual.titleAccent} onChange={(e) => patch("ritual", { titleAccent: e.target.value })} />
            </Field>
            <Field label="Pie de foto">
              <TextInput value={c.ritual.caption} onChange={(e) => patch("ritual", { caption: e.target.value })} />
            </Field>
          </div>
          {c.ritual.steps.map((step, idx) => (
            <div key={idx} className="space-y-3 rounded-xl border border-stone p-4">
              <p className="text-[11px] font-bold tracking-[0.16em] text-[#D6B980] uppercase">{step.when || `Paso ${idx + 1}`}</p>
              <div className="grid gap-3 sm:grid-cols-3">
                <TextInput value={step.num} onChange={(e) => patch("ritual", { steps: c.ritual.steps.map((row, i) => (i === idx ? { ...row, num: e.target.value } : row)) })} placeholder="01" />
                <TextInput value={step.when} onChange={(e) => patch("ritual", { steps: c.ritual.steps.map((row, i) => (i === idx ? { ...row, when: e.target.value } : row)) })} placeholder="Mañana" />
                <TextInput value={step.title} onChange={(e) => patch("ritual", { steps: c.ritual.steps.map((row, i) => (i === idx ? { ...row, title: e.target.value } : row)) })} placeholder="Título" />
              </div>
              <TextArea value={step.text} onChange={(e) => patch("ritual", { steps: c.ritual.steps.map((row, i) => (i === idx ? { ...row, text: e.target.value } : row)) })} />
            </div>
          ))}
          <ImageField label="Foto del ritual" value={c.ritual.image} onChange={(image) => patch("ritual", { image })} />
          <Field label="Texto alternativo">
            <TextInput value={c.ritual.imageAlt} onChange={(e) => patch("ritual", { imageAlt: e.target.value })} />
          </Field>
          <SaveBar saving={saving} onSave={save} contentKey="ritual" />
        </Card>
      )}

      {tab === "origin" && (
        <Card className="space-y-4 p-5 sm:p-6">
          <h2 className="font-serif text-xl text-forest">Origen</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Antetítulo" className="sm:col-span-2">
              <TextInput value={c.origin.eyebrow} onChange={(e) => patch("origin", { eyebrow: e.target.value })} />
            </Field>
            <Field label="Título">
              <TextInput value={c.origin.title} onChange={(e) => patch("origin", { title: e.target.value })} />
            </Field>
            <Field label="Título en cursiva">
              <TextInput value={c.origin.titleAccent} onChange={(e) => patch("origin", { titleAccent: e.target.value })} />
            </Field>
            <Field label="Pie de foto">
              <TextInput value={c.origin.caption} onChange={(e) => patch("origin", { caption: e.target.value })} />
            </Field>
          </div>
          {c.origin.paragraphs.map((paragraph, idx) => (
            <Field key={idx} label={`Párrafo ${idx + 1}`}>
              <TextArea rows={4} value={paragraph} onChange={(e) => patch("origin", { paragraphs: c.origin.paragraphs.map((row, i) => (i === idx ? e.target.value : row)) })} />
            </Field>
          ))}
          <ImageField label="Foto botánica" value={c.origin.image} onChange={(image) => patch("origin", { image })} />
          <Field label="Texto alternativo">
            <TextInput value={c.origin.imageAlt} onChange={(e) => patch("origin", { imageAlt: e.target.value })} />
          </Field>
          <h3 className="pt-2 font-serif text-lg text-forest">Arrecife</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Antetítulo">
              <TextInput value={c.origin.reefEyebrow} onChange={(e) => patch("origin", { reefEyebrow: e.target.value })} />
            </Field>
            <Field label="Botón">
              <TextInput value={c.origin.reefCta} onChange={(e) => patch("origin", { reefCta: e.target.value })} />
            </Field>
            <Field label="Título" className="sm:col-span-2">
              <TextInput value={c.origin.reefTitle} onChange={(e) => patch("origin", { reefTitle: e.target.value })} />
            </Field>
            <Field label="Palabra en cursiva">
              <TextInput value={c.origin.reefTitleAccent} onChange={(e) => patch("origin", { reefTitleAccent: e.target.value })} />
            </Field>
            <Field label="Texto" className="sm:col-span-2">
              <TextArea value={c.origin.reefText} onChange={(e) => patch("origin", { reefText: e.target.value })} />
            </Field>
            <Field label="Mensaje de WhatsApp" className="sm:col-span-2">
              <TextArea value={c.origin.reefMessage} onChange={(e) => patch("origin", { reefMessage: e.target.value })} />
            </Field>
          </div>
          <ImageField label="Foto del arrecife" value={c.origin.reefImage} onChange={(reefImage) => patch("origin", { reefImage })} />
          <Field label="Texto alternativo">
            <TextInput value={c.origin.reefImageAlt} onChange={(e) => patch("origin", { reefImageAlt: e.target.value })} />
          </Field>
          <SaveBar saving={saving} onSave={save} contentKey="origin" />
        </Card>
      )}

      {tab === "kit" && (
        <Card className="space-y-4 p-5 sm:p-6">
          <h2 className="font-serif text-xl text-forest">Kit UAY</h2>
          <p className="text-sm text-taupe">Contenido editorial. No tiene stock propio: el inventario vive en cada esencial.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Antetítulo">
              <TextInput value={c.kit.eyebrow} onChange={(e) => patch("kit", { eyebrow: e.target.value })} />
            </Field>
            <Field label="Subtítulo en cursiva">
              <TextInput value={c.kit.subtitle} onChange={(e) => patch("kit", { subtitle: e.target.value })} />
            </Field>
            <Field label="Título" className="sm:col-span-2">
              <TextInput value={c.kit.title} onChange={(e) => patch("kit", { title: e.target.value })} />
            </Field>
            <Field label="Descripción" className="sm:col-span-2">
              <TextArea value={c.kit.description} onChange={(e) => patch("kit", { description: e.target.value })} />
            </Field>
            <Field label="Etiqueta del total">
              <TextInput value={c.kit.priceLabel} onChange={(e) => patch("kit", { priceLabel: e.target.value })} />
            </Field>
            <Field label="Precio del kit (COP)" hint="Entero. 160000 se ve como $160.000">
              <TextInput type="number" min={0} step={1} value={String(c.kit.price)} onChange={(e) => patch("kit", { price: Number(e.target.value || 0) })} />
            </Field>
            <Field label="Botón">
              <TextInput value={c.kit.cta} onChange={(e) => patch("kit", { cta: e.target.value })} />
            </Field>
          </div>
          <Field label="Mensaje de WhatsApp">
            <TextArea value={c.kit.whatsappMessage} onChange={(e) => patch("kit", { whatsappMessage: e.target.value })} />
          </Field>
          {c.kit.includes.map((item, idx) => (
            <div key={idx} className="grid gap-2 rounded-xl border border-stone p-4 sm:grid-cols-[1fr_1fr_8rem_auto]">
              <TextInput value={item.name} onChange={(e) => patch("kit", { includes: c.kit.includes.map((row, i) => (i === idx ? { ...row, name: e.target.value } : row)) })} placeholder="Nombre" />
              <TextInput value={item.when} onChange={(e) => patch("kit", { includes: c.kit.includes.map((row, i) => (i === idx ? { ...row, when: e.target.value } : row)) })} placeholder="Día · FPS 70 · 50 ml" />
              <TextInput type="number" min={0} step={1} value={String(item.price)} onChange={(e) => patch("kit", { includes: c.kit.includes.map((row, i) => (i === idx ? { ...row, price: Number(e.target.value || 0) } : row)) })} />
              <ItemActions
                idx={idx}
                total={c.kit.includes.length}
                onMove={(to) => patch("kit", { includes: moveItem(c.kit.includes, idx, to) })}
                onDelete={() => patch("kit", { includes: c.kit.includes.filter((_, i) => i !== idx) })}
              />
            </div>
          ))}
          <button
            type="button"
            onClick={() => patch("kit", { includes: [...c.kit.includes, { name: "", when: "", price: 0 }] })}
            className="inline-flex items-center gap-1 text-[13px] font-bold text-taupe hover:text-forest"
          >
            <Plus size={14} /> Agregar incluido
          </button>
          <ImageField label="Foto del kit" value={c.kit.image} onChange={(image) => patch("kit", { image })} />
          <Field label="Texto alternativo">
            <TextInput value={c.kit.imageAlt} onChange={(e) => patch("kit", { imageAlt: e.target.value })} />
          </Field>
          <SaveBar saving={saving} onSave={save} contentKey="kit" />
        </Card>
      )}

      {tab === "how_to_buy" && (
        <Card className="space-y-4 p-5 sm:p-6">
          <h2 className="font-serif text-xl text-forest">Cómo comprar</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Antetítulo">
              <TextInput value={c.how_to_buy.eyebrow} onChange={(e) => patch("how_to_buy", { eyebrow: e.target.value })} />
            </Field>
            <Field label="Botón">
              <TextInput value={c.how_to_buy.cta} onChange={(e) => patch("how_to_buy", { cta: e.target.value })} />
            </Field>
            <Field label="Título">
              <TextInput value={c.how_to_buy.title} onChange={(e) => patch("how_to_buy", { title: e.target.value })} />
            </Field>
            <Field label="Segunda línea">
              <TextInput value={c.how_to_buy.titleMiddle} onChange={(e) => patch("how_to_buy", { titleMiddle: e.target.value })} />
            </Field>
            <Field label="Palabra en cursiva">
              <TextInput value={c.how_to_buy.titleAccent} onChange={(e) => patch("how_to_buy", { titleAccent: e.target.value })} />
            </Field>
          </div>
          <Field label="Nota de pagos">
            <TextArea value={c.how_to_buy.paymentNote} onChange={(e) => patch("how_to_buy", { paymentNote: e.target.value })} />
          </Field>
          <Field label="Mensaje de WhatsApp">
            <TextArea value={c.how_to_buy.ctaMessage} onChange={(e) => patch("how_to_buy", { ctaMessage: e.target.value })} />
          </Field>
          {c.how_to_buy.steps.map((step, idx) => (
            <div key={idx} className="space-y-3 rounded-xl border border-stone p-4">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold tracking-[0.16em] text-[#D6B980] uppercase">Paso {step.num || idx + 1}</p>
                <ItemActions
                  idx={idx}
                  total={c.how_to_buy.steps.length}
                  onMove={(to) => patch("how_to_buy", { steps: moveItem(c.how_to_buy.steps, idx, to) })}
                  onDelete={() => patch("how_to_buy", { steps: c.how_to_buy.steps.filter((_, i) => i !== idx) })}
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-[5rem_1fr]">
                <TextInput value={step.num} onChange={(e) => patch("how_to_buy", { steps: c.how_to_buy.steps.map((row, i) => (i === idx ? { ...row, num: e.target.value } : row)) })} />
                <TextInput value={step.title} onChange={(e) => patch("how_to_buy", { steps: c.how_to_buy.steps.map((row, i) => (i === idx ? { ...row, title: e.target.value } : row)) })} />
              </div>
              <TextArea value={step.text} onChange={(e) => patch("how_to_buy", { steps: c.how_to_buy.steps.map((row, i) => (i === idx ? { ...row, text: e.target.value } : row)) })} />
            </div>
          ))}
          <button
            type="button"
            onClick={() => patch("how_to_buy", { steps: [...c.how_to_buy.steps, { num: "0" + (c.how_to_buy.steps.length + 1), title: "", text: "" }] })}
            className="inline-flex items-center gap-1 text-[13px] font-bold text-taupe hover:text-forest"
          >
            <Plus size={14} /> Agregar paso
          </button>
          <SaveBar saving={saving} onSave={save} contentKey="how_to_buy" />
        </Card>
      )}

      {tab === "faq" && (
        <Card className="space-y-4 p-5 sm:p-6">
          <h2 className="font-serif text-xl text-forest">FAQ</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Antetítulo">
              <TextInput value={c.faq.eyebrow} onChange={(e) => patch("faq", { eyebrow: e.target.value })} />
            </Field>
            <Field label="Título">
              <TextInput value={c.faq.title} onChange={(e) => patch("faq", { title: e.target.value })} />
            </Field>
          </div>
          {c.faq.items.map((item, idx) => (
            <div key={idx} className="space-y-3 rounded-xl border border-stone p-4">
              <div className="flex justify-end">
                <ItemActions
                  idx={idx}
                  total={c.faq.items.length}
                  onMove={(to) => patch("faq", { items: moveItem(c.faq.items, idx, to) })}
                  onDelete={() => patch("faq", { items: c.faq.items.filter((_, i) => i !== idx) })}
                />
              </div>
              <TextInput value={item.question} onChange={(e) => patch("faq", { items: c.faq.items.map((row, i) => (i === idx ? { ...row, question: e.target.value } : row)) })} placeholder="Pregunta" />
              <TextArea value={item.answer} onChange={(e) => patch("faq", { items: c.faq.items.map((row, i) => (i === idx ? { ...row, answer: e.target.value } : row)) })} placeholder="Respuesta" />
            </div>
          ))}
          <button type="button" onClick={() => patch("faq", { items: [...c.faq.items, { question: "", answer: "" }] })} className="inline-flex items-center gap-1 text-[13px] font-bold text-taupe hover:text-forest">
            <Plus size={14} /> Agregar pregunta
          </button>
          <SaveBar saving={saving} onSave={save} contentKey="faq" />
        </Card>
      )}

      {tab === "footer" && (
        <Card className="space-y-4 p-5 sm:p-6">
          <h2 className="font-serif text-xl text-forest">Footer</h2>
          <p className="text-sm text-taupe">WhatsApp, Instagram y Beacons se editan en General. Aquí vive el cierre de la página.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Frase" className="sm:col-span-2">
              <TextInput value={c.footer.tagline} onChange={(e) => patch("footer", { tagline: e.target.value })} />
            </Field>
            <Field label="Palabra en dorado">
              <TextInput value={c.footer.taglineAccent} onChange={(e) => patch("footer", { taglineAccent: e.target.value })} />
            </Field>
            <Field label="Línea legal">
              <TextInput value={c.footer.legal} onChange={(e) => patch("footer", { legal: e.target.value })} />
            </Field>
            <Field label="Descripción" className="sm:col-span-2">
              <TextArea value={c.footer.description} onChange={(e) => patch("footer", { description: e.target.value })} />
            </Field>
            <Field label="Etiqueta del mapa">
              <TextInput value={c.footer.mapLabel} onChange={(e) => patch("footer", { mapLabel: e.target.value })} />
            </Field>
            <Field label="Etiqueta de contacto">
              <TextInput value={c.footer.writeLabel} onChange={(e) => patch("footer", { writeLabel: e.target.value })} />
            </Field>
            <Field label="Etiqueta de Instagram">
              <TextInput value={c.footer.instagramLabel} onChange={(e) => patch("footer", { instagramLabel: e.target.value })} />
            </Field>
            <Field label="Etiqueta de Beacons">
              <TextInput value={c.footer.beaconsLabel} onChange={(e) => patch("footer", { beaconsLabel: e.target.value })} />
            </Field>
          </div>
          <SaveBar saving={saving} onSave={save} contentKey="footer" />
        </Card>
      )}
    </div>
  );
}
