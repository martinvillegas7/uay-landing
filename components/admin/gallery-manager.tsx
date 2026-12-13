"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, Star, Trash2, Upload, Link2 } from "lucide-react";
import { Button, apiFetch, inputClass } from "@/components/admin/ui";

const MAX_BYTES = 4 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"];

export default function GalleryManager({ images, onChange }: { images: string[]; onChange: (images: string[]) => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(0);
  const [url, setUrl] = useState("");

  const upload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const list = Array.from(files);
    let current = [...images];
    for (const file of list) {
      if (!ALLOWED.includes(file.type)) {
        toast.error(`${file.name}: formato no permitido (JPG, PNG, WEBP, AVIF o GIF).`);
        continue;
      }
      if (file.size > MAX_BYTES) {
        toast.error(`${file.name}: supera 4 MB.`);
        continue;
      }
      setUploading((n) => n + 1);
      try {
        const form = new FormData();
        form.append("file", file);
        const res = await apiFetch<{ url: string }>("/api/admin/upload", { method: "POST", body: form });
        current = [...current, res.url];
        onChange(current);
        toast.success(`Foto subida: ${file.name}`);
      } catch (err) {
        toast.error((err as Error).message);
      } finally {
        setUploading((n) => n - 1);
      }
    }
    if (fileRef.current) fileRef.current.value = "";
  };

  const addUrl = () => {
    const v = url.trim();
    if (!(v.startsWith("/") || /^https:\/\//i.test(v))) {
      toast.error("Pega una URL que empiece por https:// (o una ruta local /archivo.jpg).");
      return;
    }
    if (images.includes(v)) {
      toast.error("Esa foto ya está en la galería.");
      return;
    }
    onChange([...images, v]);
    setUrl("");
    toast.success("Foto agregada desde URL");
  };

  const move = (from: number, to: number) => {
    if (to < 0 || to >= images.length) return;
    const next = [...images];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  };

  return (
    <div className="space-y-4">
      {images.length === 0 ? (
        <div className="border-[1.5px] border-dashed border-dash rounded-2xl p-8 text-center text-sm text-taupe bg-sand/40">
          Aún no hay fotos. Sube una o pega una URL.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {images.map((src, idx) => (
            <div key={src + idx} className="relative group rounded-xl overflow-hidden border border-stone bg-sand">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={`Foto ${idx + 1}`} className="w-full aspect-square object-cover" />
              {idx === 0 && (
                <span className="absolute left-2 top-2 bg-charcoal text-white text-[10.5px] font-bold px-2 py-0.5 rounded-full">
                  Principal
                </span>
              )}
              <div className="absolute inset-x-0 bottom-0 flex justify-between gap-1 p-1.5 bg-white/90 border-t border-stone">
                <button type="button" onClick={() => move(idx, idx - 1)} disabled={idx === 0} className="p-1.5 rounded-lg hover:bg-sand disabled:opacity-30" aria-label="Mover a la izquierda">
                  <ArrowLeft size={15} />
                </button>
                <button type="button" onClick={() => move(idx, 0)} disabled={idx === 0} className="p-1.5 rounded-lg hover:bg-sand disabled:opacity-30" aria-label="Usar como principal" title="Usar como principal">
                  <Star size={15} />
                </button>
                <button type="button" onClick={() => move(idx, idx + 1)} disabled={idx === images.length - 1} className="p-1.5 rounded-lg hover:bg-sand disabled:opacity-30" aria-label="Mover a la derecha">
                  <ArrowRight size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => onChange(images.filter((_, i) => i !== idx))}
                  className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                  aria-label="Quitar foto"
                  title="Quitar foto"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <input ref={fileRef} type="file" accept={ALLOWED.join(",")} multiple hidden onChange={(e) => upload(e.target.files)} />
        <Button variant="outline" onClick={() => fileRef.current?.click()} disabled={uploading > 0}>
          <Upload size={15} /> {uploading > 0 ? "Subiendo..." : "Subir fotos"}
        </Button>
        <div className="flex flex-1 gap-2">
          <input
            className={inputClass}
            placeholder="O pega la URL de una imagen (https://...)"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addUrl();
              }
            }}
          />
          <Button variant="outline" onClick={addUrl} className="shrink-0">
            <Link2 size={15} /> Agregar
          </Button>
        </div>
      </div>
      <p className="text-xs text-taupe">
        Máximo 4 MB por foto (JPG, PNG, WEBP, AVIF o GIF). La primera foto es la principal. Las fotos quitadas se borran definitivamente al guardar.
      </p>
    </div>
  );
}
