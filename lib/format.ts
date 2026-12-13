/** Formats an integer COP amount as "$85.000". Safe on server and client. */
export function formatCOP(price: number | null | undefined): string {
  const n = Math.round(Number(price) || 0);
  return "$" + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

const BLOB_HOST_SUFFIX = ".public.blob.vercel-storage.com";

export function isBlobUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === "https:" && u.hostname.endsWith(BLOB_HOST_SUFFIX);
  } catch {
    return false;
  }
}

/** next/image can optimize local files and Vercel Blob hosts declared in next.config. */
export function canOptimizeImage(src: string): boolean {
  return src.startsWith("/") || isBlobUrl(src);
}

export function isSoldOut(p: { stock: number; isAvailable: boolean }): boolean {
  return !p.isAvailable || p.stock <= 0;
}

export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
