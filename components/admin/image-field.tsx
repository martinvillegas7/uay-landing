"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { Upload } from "lucide-react";
import { Button, Field, TextInput, apiFetch } from "@/components/admin/ui";

const MAX_BYTES = 4 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"];

export default function ImageField({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const upload = async (file: File | undefined) => {
    if (!file) return;
    if (!ALLOWED.includes(file.type)) {
      toast.error("Formato no permitido. Usa JPG, PNG, WEBP, AVIF o GIF.");
      return;
    }
    if (file.size > MAX_BYTES) {
      toast.error("La imagen supera 4 MB.");
      return;
    }
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await apiFetch<{ url: string }>("/api/admin/upload", { method: "POST", body: form });
      onChange(res.url);
      toast.success("Foto subida");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <Field label={label} hint={hint}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="h-24 w-24 shrink-0 rounded-xl border border-stone bg-linen object-cover" />
        ) : (
          <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl border border-dashed border-dash bg-linen text-[11px] text-taupe">
            Sin foto
          </div>
        )}
        <div className="min-w-0 flex-1 space-y-2">
          <TextInput value={value} onChange={(e) => onChange(e.target.value)} placeholder="/images/... o https://..." />
          <input ref={fileRef} type="file" accept={ALLOWED.join(",")} hidden onChange={(e) => upload(e.target.files?.[0])} />
          <Button variant="outline" onClick={() => fileRef.current?.click()} disabled={uploading}>
            <Upload size={15} /> {uploading ? "Subiendo..." : "Subir foto"}
          </Button>
        </div>
      </div>
    </Field>
  );
}
