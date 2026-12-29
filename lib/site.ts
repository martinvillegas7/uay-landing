/** Canonical production origin. Used by metadata, JSON-LD, sitemap, robots and llms.txt. */
export const SITE_URL = "https://uay-landing.vercel.app"

export const SITE_NAME = "UAY – Sabiduría Ancestral"

export const SITE_LOCALE = "es_CO"

export const SITE_LANGUAGE = "es-CO"

export const SITE_TITLE =
  "UAY – Sabiduría Ancestral | Aceite de Cacay y Protector Solar Mineral FPS 70"

export const SITE_DESCRIPTION =
  "Cosmética consciente en Medellín, Colombia. Aceite de Cacay 100% puro y Protector Solar Mineral FPS 70, seguro para los arrecifes. Envíos a toda Colombia."

export const OG_IMAGE = {
  url: "/opengraph-image.jpg",
  width: 1200,
  height: 630,
  alt: "UAY – Sabiduría Ancestral: Aceite de Cacay 100% puro y Protector Solar Mineral FPS 70, cosmética consciente en Medellín.",
} as const

export function absoluteUrl(path = "/"): string {
  if (!path) return SITE_URL
  if (/^https?:\/\//i.test(path)) return path
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`
}

export function isLipCareProduct(product: { name?: string; shortName?: string; slug?: string; id?: string }): boolean {
  const haystack = `${product.id ?? ""} ${product.slug ?? ""} ${product.name ?? ""} ${product.shortName ?? ""}`.toLowerCase()
  return haystack.includes("lip care") || haystack.includes("lip-care") || haystack.includes("lipcare")
}
