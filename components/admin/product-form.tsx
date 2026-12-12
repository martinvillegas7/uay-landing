"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, Trash2 } from "lucide-react";
import type { SpecPair, StoreProduct } from "@/lib/types";
import { formatCOP } from "@/lib/format";
import { Button, Card, ConfirmDialog, Field, TextArea, TextInput, Toggle, apiFetch } from "@/components/admin/ui";
import GalleryManager from "@/components/admin/gallery-manager";

type FormState = {
  name: string;
  shortName: string;
  slug: string;
  num: string;
  eyebrow: string;
  size: string;
  caption: string;
  imageAlt: string;
  price: string;
  stock: string;
  lowStockThreshold: string;
  isAvailable: boolean;
  isFeatured: boolean;
  isVisible: boolean;
  sortOrder: string;
  paragraph: string;
  note: string;
  specs: SpecPair[];
  whatsappMessage: string;
  whatsappContext: string;
  images: string[];
};

function toState(p?: StoreProduct): FormState {
  return {
    name: p?.name ?? "",
    shortName: p?.shortName ?? "",
    slug: p?.slug ?? "",
    num: p?.num ?? "",
    eyebrow: p?.eyebrow ?? "",
    size: p?.size ?? "",
    caption: p?.caption ?? "",
    imageAlt: p?.imageAlt ?? "",
    price: p ? String(p.price) : "",
    stock: p ? String(p.stock) : "0",
    lowStockThreshold: p ? String(p.lowStockThreshold) : "5",
    isAvailable: p?.isAvailable ?? true,
    isFeatured: p?.isFeatured ?? true,
    isVisible: p?.isVisible ?? true,
    sortOrder: p ? String(p.sortOrder) : "0",
    paragraph: p?.paragraph ?? "",
    note: p?.note ?? "",
    specs: p?.specs?.length ? p.specs.map((s) => ({ ...s })) : [{ label: "", value: "" }],
    whatsappMessage: p?.whatsappMessage ?? "",
    whatsappContext: p?.whatsappContext ?? "",
    images: p?.images?.length ? p.images : p?.image ? [p.image] : [],
  };
}

export default function ProductForm({ product }: { product?: StoreProduct }) {
  const router = useRouter();
  const isNew = !product;
  const [f, setF] = useState<FormState>(() => toState(product));
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setF((prev) => ({ ...prev, [key]: value }));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const price = Number(f.price);
    if (!f.name.trim() || !f.shortName.trim()) return toast.error("El nombre completo y el nombre en la tienda son obligatorios.");
    if (!Number.isInteger(price) || price < 0) return toast.error("El precio debe ser un número entero en pesos (sin puntos).");
    if (f.images.length === 0) return toast.error("Agrega al menos una foto.");
    setSaving(true);
    try {
      const payload = {
        name: f.name,
        shortName: f.shortName,
        slug: f.slug || undefined,
        num: f.num,
        eyebrow: f.eyebrow,
        size: f.size,
        caption: f.caption,
        imageAlt: f.imageAlt,
        paragraph: f.paragraph || null,
        note: f.note || null,
        specs: f.specs.map((s) => ({ label: s.label.trim(), value: s.value.trim() })).filter((s) => s.label && s.value),
        whatsappMessage: f.whatsappMessage,
        whatsappContext: f.whatsappContext,
        price,
        stock: Number(f.stock || 0),
        lowStockThreshold: Number(f.lowStockThreshold || 0),
        isAvailable: f.isAvailable,
        isFeatured: f.isFeatured,
        isVisible: f.isVisible,
        sortOrder: Number(f.sortOrder || 0),
        images: f.images,
      };
      const res = await apiFetch<{ product: StoreProduct }>(isNew ? "/api/admin/products" : `/api/admin/products/${product!.id}`, {
        method: isNew ? "POST" : "PUT",
        body: JSON.stringify(payload),
      });
      toast.success(isNew ? "Producto creado" : "Cambios guardados");
      if (isNew) {
        router.replace(`/admin/productos/${res.product.id}`);
      } else {
        setF(toState({ ...product!, ...res.product, specs: Array.isArray(res.product.specs) ? res.product.specs : [] }));
      }
      router.refresh();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async () => {
    if (!product) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/admin/products/${product.id}`, { method: "DELETE" });
      toast.success("Producto eliminado");
      router.replace("/admin/productos");
      router.refresh();
    } catch (err) {
      toast.error((err as Error).message);
      setDeleting(false);
    }
  };

  const price = Number(f.price);

  return (
    <form onSubmit={onSubmit} className="space-y-6 pb-28">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin/productos" className="inline-flex items-center gap-1.5 text-sm font-semibold text-taupe hover:text-forest">
          <ArrowLeft size={16} /> Productos
        </Link>
        {!isNew && (
          <div className="flex gap-2">
            <a href="/#productos" target="_blank" rel="noopener noreferrer" className="px-3 py-2 text-sm font-semibold text-taupe hover:text-forest">
              Ver en la landing ↗
            </a>
            <Button variant="ghost" className="!text-red-600" onClick={() => setConfirmDelete(true)}>
              <Trash2 size={15} /> Eliminar
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <Card className="space-y-4 p-5 sm:p-6">
            <h2 className="font-serif text-xl text-forest">El esencial</h2>
            <Field label="Nombre completo *" hint="Así aparece en ventas, compras y el pedido de WhatsApp.">
              <TextInput value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="Aceite de Cacay 100% Puro" required />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nombre en la tienda *" hint="El título grande de la ficha.">
                <TextInput value={f.shortName} onChange={(e) => set("shortName", e.target.value)} placeholder="Aceite de Cacay" required />
              </Field>
              <Field label="Número" hint="Ej. 01">
                <TextInput value={f.num} onChange={(e) => set("num", e.target.value)} />
              </Field>
              <Field label="Antetítulo" hint="En el protector, escribe siempre FPS 70.">
                <TextInput value={f.eyebrow} onChange={(e) => set("eyebrow", e.target.value)} placeholder="FPS 70 · filtros 100% minerales" />
              </Field>
              <Field label="Tamaño">
                <TextInput value={f.size} onChange={(e) => set("size", e.target.value)} placeholder="25 ml" />
              </Field>
              <Field label="Slug (URL)" hint={isNew ? "Opcional, se genera solo." : undefined}>
                <TextInput value={f.slug} onChange={(e) => set("slug", e.target.value.toLowerCase())} placeholder="aceite-cacay" />
              </Field>
              <Field label="Pie de foto">
                <TextInput value={f.caption} onChange={(e) => set("caption", e.target.value)} placeholder="Aceite de Cacay · 25 ml" />
              </Field>
            </div>
            <Field label="Texto alternativo de la foto">
              <TextInput value={f.imageAlt} onChange={(e) => set("imageAlt", e.target.value)} />
            </Field>
          </Card>

          <Card className="space-y-4 p-5 sm:p-6">
            <h2 className="font-serif text-xl text-forest">Fotos</h2>
            <GalleryManager images={f.images} onChange={(imgs) => set("images", imgs)} />
          </Card>

          <Card className="space-y-4 p-5 sm:p-6">
            <h2 className="font-serif text-xl text-forest">Texto editorial</h2>
            <Field label="Párrafo">
              <TextArea rows={5} value={f.paragraph} onChange={(e) => set("paragraph", e.target.value)} />
            </Field>
            <Field label="Nota" hint="Se muestra en cursiva, debajo del párrafo. El protector la usa para el arrecife.">
              <TextArea rows={2} value={f.note} onChange={(e) => set("note", e.target.value)} />
            </Field>
            <div>
              <span className="mb-1.5 block text-[13px] font-semibold">Ficha técnica</span>
              <div className="space-y-2">
                {f.specs.map((spec, idx) => (
                  <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-[10rem_1fr_auto]">
                    <TextInput
                      value={spec.label}
                      placeholder="Etiqueta"
                      onChange={(e) => {
                        const specs = [...f.specs];
                        specs[idx] = { ...spec, label: e.target.value };
                        set("specs", specs);
                      }}
                    />
                    <TextInput
                      value={spec.value}
                      placeholder="Valor"
                      onChange={(e) => {
                        const specs = [...f.specs];
                        specs[idx] = { ...spec, value: e.target.value };
                        set("specs", specs);
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => set("specs", f.specs.filter((_, i) => i !== idx))}
                      className="h-10 rounded-xl border border-stone text-taupe hover:border-red-200 hover:text-red-600"
                      aria-label="Quitar fila"
                    >
                      ×
                    </button>
                  </div>
                ))}
                <button type="button" onClick={() => set("specs", [...f.specs, { label: "", value: "" }])} className="text-[13px] font-bold text-taupe hover:text-forest">
                  + Agregar fila
                </button>
              </div>
            </div>
            <Field label="Mensaje de WhatsApp">
              <TextArea rows={3} value={f.whatsappMessage} onChange={(e) => set("whatsappMessage", e.target.value)} />
            </Field>
            <Field label="Contexto interno" hint="Solo para el equipo. No se publica en la landing.">
              <TextInput value={f.whatsappContext} onChange={(e) => set("whatsappContext", e.target.value)} />
            </Field>
          </Card>
        </div>

        <div className="space-y-6 xl:sticky xl:top-6">
          <Card className="space-y-4 p-5 sm:p-6">
            <h2 className="font-serif text-xl text-forest">Precio</h2>
            <Field label="Precio (COP) *" hint={price > 0 ? formatCOP(price) : "Solo números, sin puntos."}>
              <TextInput type="number" inputMode="numeric" min={0} step={1} value={f.price} onChange={(e) => set("price", e.target.value)} required />
            </Field>
          </Card>

          <Card className="space-y-4 p-5 sm:p-6">
            <h2 className="font-serif text-xl text-forest">Inventario</h2>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Unidades en stock">
                <TextInput type="number" inputMode="numeric" min={0} step={1} value={f.stock} onChange={(e) => set("stock", e.target.value)} />
              </Field>
              <Field label="Alerta stock bajo">
                <TextInput type="number" inputMode="numeric" min={0} step={1} value={f.lowStockThreshold} onChange={(e) => set("lowStockThreshold", e.target.value)} />
              </Field>
            </div>
            {!isNew && <p className="text-xs text-taupe">Los cambios de stock quedan registrados en el historial de movimientos.</p>}
          </Card>

          <Card className="space-y-4 p-5 sm:p-6">
            <h2 className="font-serif text-xl text-forest">Visibilidad</h2>
            <div className="flex flex-col gap-3">
              <Toggle checked={f.isAvailable} onChange={(v) => set("isAvailable", v)} label="Disponible para la venta" />
              <Toggle checked={f.isVisible} onChange={(v) => set("isVisible", v)} label="Visible en la landing" />
            </div>
            <Field label="Orden" hint="Los números menores aparecen primero.">
              <TextInput type="number" step={1} value={f.sortOrder} onChange={(e) => set("sortOrder", e.target.value)} />
            </Field>
          </Card>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-stone bg-white/95 backdrop-blur lg:left-[260px]">
        <div className="mx-auto flex max-w-[1200px] items-center justify-end gap-3 px-4 py-3.5 sm:px-8">
          <Link href="/admin/productos" className="px-3 text-sm font-semibold text-taupe hover:text-forest">
            Cancelar
          </Link>
          <Button type="submit" disabled={saving} className="min-w-[160px]">
            {saving ? "Guardando..." : isNew ? "Crear producto" : "Guardar cambios"}
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="¿Eliminar producto?"
        description={`Se eliminará "${product?.shortName ?? ""}", su historial de inventario y sus fotos subidas. Esta acción no se puede deshacer.`}
        busy={deleting}
        onConfirm={onDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </form>
  );
}
