import { NextResponse, type NextRequest } from "next/server";
import { put } from "@vercel/blob";
import { jsonError, requireAdminApi } from "@/lib/admin-api";
import { slugify } from "@/lib/format";

export const dynamic = "force-dynamic";

const MAX_BYTES = 4 * 1024 * 1024; // 4 MB
const ALLOWED = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/avif", "avif"],
  ["image/gif", "gif"],
]);

/**
 * The ONLY place in the codebase that writes to Vercel Blob (put), and only on
 * an explicit upload by a signed-in admin. Never list()/head() anywhere.
 */
export async function POST(req: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return jsonError("El almacenamiento de fotos (Vercel Blob) no está configurado.", 503);
  }

  const len = Number(req.headers.get("content-length") || 0);
  if (len > MAX_BYTES + 64 * 1024) return jsonError("La imagen supera 4 MB.", 413);

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return jsonError("Solicitud inválida");
  }
  const file = form.get("file");
  if (!(file instanceof File)) return jsonError("No se recibió ninguna imagen.");
  const ext = ALLOWED.get(file.type);
  if (!ext) return jsonError("Formato no permitido. Usa JPG, PNG, WEBP, AVIF o GIF.");
  if (file.size > MAX_BYTES) return jsonError("La imagen supera 4 MB.", 413);
  if (file.size === 0) return jsonError("La imagen está vacía.");

  const baseName = slugify(file.name.replace(/\.[^.]+$/, "")) || "foto";
  try {
    const blob = await put(`productos/${baseName}.${ext}`, file, {
      access: "public",
      addRandomSuffix: true,
      cacheControlMaxAge: 31536000,
      contentType: file.type,
    });
    return NextResponse.json({ ok: true, url: blob.url });
  } catch (err) {
    console.error("[upload]", err);
    return jsonError("No se pudo subir la imagen. Intenta de nuevo.", 500);
  }
}
