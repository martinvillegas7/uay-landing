import { NextResponse, type NextRequest } from "next/server";
import { put } from "@vercel/blob";
import { jsonError, requireAdminApi } from "@/lib/admin-api";
import { slugify } from "@/lib/format";

export const dynamic = "force-dynamic";

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["application/pdf", "pdf"],
]);

/**
 * Invoice uploads (Compras / Restock). Writes to Vercel Blob with put() ONLY on
 * an explicit upload by a signed-in admin. Never list()/head() anywhere.
 */
export async function POST(req: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return jsonError("El almacenamiento de archivos (Vercel Blob) no está configurado.", 503);
  }

  const len = Number(req.headers.get("content-length") || 0);
  if (len > MAX_BYTES + 64 * 1024) return jsonError("El archivo supera 5 MB.", 413);

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return jsonError("Solicitud inválida");
  }
  const file = form.get("file");
  if (!(file instanceof File)) return jsonError("No se recibió ningún archivo.");
  const ext = ALLOWED.get(file.type);
  if (!ext) return jsonError("Formato no permitido. Usa JPG, PNG, WEBP o PDF.");
  if (file.size > MAX_BYTES) return jsonError("El archivo supera 5 MB.", 413);
  if (file.size === 0) return jsonError("El archivo está vacío.");

  const baseName = slugify(file.name.replace(/\.[^.]+$/, "")) || "factura";
  try {
    const blob = await put("facturas/" + baseName + "." + ext, file, {
      access: "public",
      addRandomSuffix: true,
      cacheControlMaxAge: 31536000,
      contentType: file.type,
    });
    return NextResponse.json({ ok: true, url: blob.url, fileName: file.name.slice(0, 200), contentType: file.type });
  } catch (err) {
    console.error("[upload-invoice]", err);
    return jsonError("No se pudo subir la factura. Intenta de nuevo.", 500);
  }
}
