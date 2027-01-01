import { DEFAULT_SITE_CONTENT } from "./default-content"
import { DEFAULT_PRODUCTS } from "./products"
import type { SiteContent, StoreProduct } from "./types"

/** Rutas de stock, banco de imágenes o fotos editadas con IA que ya no deben verse en la tienda. */
export const LEGACY_IMAGE_PATHS = [
  "/images/cream-swoosh.jpg",
  "/images/hands-oil-drop.jpg",
  "/images/leaf-macro-green.jpg",
  "/images/reef-aerial-wide.jpg",
  "/images/uay-real-aceite-caja.jpg",
  "/images/uay-real-flatlay.jpg",
] as const

const LEGACY_IMAGE_SET = new Set<string>(LEGACY_IMAGE_PATHS)

const CLAIM_MARKERS = [
  "regenerador celular",
  "regenerador",
  "atenúa manchas",
  "atenua manchas",
  "cicatrices",
  "estrías",
  "estrias",
  "estimula colágeno",
  "estimula colageno",
  "tres veces",
  "con acné",
  "con acne",
  "acto sagrado",
  "menos pasos",
  "oro líquido",
  "oro liquido",
  "biodegradable",
  "seguro para arrecifes",
  "seguro para los arrecifes",
  "tu piel no necesita filtros",
]

const LEGACY_COPY_MARKERS = [
  ...CLAIM_MARKERS,
  "dos esenciales",
  "cosmética consciente · colombia",
  "el ritual completo",
  "un regalo con propósito",
  "si todavía no eliges",
  "juntos son un gesto entero",
  "declaración de amor",
  "piel que sólo necesita respeto",
  "piel que solo necesita respeto",
  "dos momentos. tu propio ritmo",
  "el cuidado también llega hasta el mar",
  "el cuidado tambien llega hasta el mar",
]

function normalizePath(src: string): string {
  if (!src) return ""
  try {
    if (/^https?:\/\//i.test(src)) return new URL(src).pathname
  } catch {
    return src
  }
  return src
}

export function isLegacyImagePath(src: string | null | undefined): boolean {
  if (!src) return false
  return LEGACY_IMAGE_SET.has(normalizePath(src))
}

function containsMarker(text: string, markers: string[]): boolean {
  const haystack = text.toLowerCase()
  return markers.some((marker) => haystack.includes(marker))
}

function productHaystack(product: StoreProduct): string {
  return [product.paragraph, product.note, product.imageAlt, product.caption, product.eyebrow, ...product.specs.map((spec) => `${spec.label} ${spec.value}`)]
    .filter(Boolean)
    .join(" ")
}

function defaultProduct(slug: string) {
  return DEFAULT_PRODUCTS.find((product) => product.slug === slug || product.id === slug)
}

/** Solo cambia rutas de fotos legacy. El admin sigue viendo el copy guardado. */
export function mapLegacyProductImages(product: StoreProduct): StoreProduct {
  const defaults = defaultProduct(product.slug) ?? defaultProduct(product.id)
  const fallbackImage = defaults?.image ?? product.image
  const fallbackImages = defaults?.images ?? (fallbackImage ? [fallbackImage] : [])
  const staleImages =
    isLegacyImagePath(product.image) || product.images.some((src) => isLegacyImagePath(src)) || !product.image

  return {
    ...product,
    image: staleImages ? fallbackImage : product.image,
    images: staleImages ? [...fallbackImages] : mapImageList(product.images, fallbackImages),
    imageAlt: staleImages && defaults ? defaults.imageAlt : product.imageAlt,
  }
}

function mapImage(src: string, fallback: string): string {
  return isLegacyImagePath(src) ? fallback : src
}

function mapImageList(images: string[], fallback: string[]): string[] {
  const mapped = images.map((src, index) => mapImage(src, fallback[index] ?? fallback[0] ?? src)).filter(Boolean)
  const unique = [...new Set(mapped)]
  return unique.length > 0 ? unique : fallback
}

/** Sustituye fotos legacy y, si el copy guardado aún promete de más, usa el texto editorial nuevo. No escribe en la base. */
export function refreshStorefrontProduct(product: StoreProduct): StoreProduct {
  const defaults = defaultProduct(product.slug) ?? defaultProduct(product.id)
  if (!defaults) {
    return {
      ...product,
      image: mapImage(product.image, product.image),
      images: product.images.map((src) => mapImage(src, src)),
    }
  }

  const staleCopy = containsMarker(productHaystack(product), CLAIM_MARKERS)
  const staleImages =
    isLegacyImagePath(product.image) || product.images.some((src) => isLegacyImagePath(src)) || !product.image

  return {
    ...product,
    image: staleImages ? defaults.image : product.image,
    images: staleImages ? [...defaults.images] : mapImageList(product.images, defaults.images),
    imageAlt: staleImages || staleCopy || !product.imageAlt ? defaults.imageAlt : product.imageAlt,
    caption: staleCopy || isLegacyImagePath(product.image) ? defaults.caption : product.caption,
    eyebrow: staleCopy ? defaults.eyebrow : product.eyebrow,
    paragraph: staleCopy ? defaults.paragraph : product.paragraph,
    note: staleCopy ? defaults.note : product.note,
    specs: staleCopy ? defaults.specs.map((spec) => ({ ...spec })) : product.specs,
  }
}

export function refreshStorefrontProducts(products: StoreProduct[]): StoreProduct[] {
  return products.map(refreshStorefrontProduct)
}

function contentHaystack(content: SiteContent): string {
  return JSON.stringify(content)
}

function mapContentImages(content: SiteContent): SiteContent {
  const defaults = DEFAULT_SITE_CONTENT
  return {
    ...content,
    hero: {
      ...content.hero,
      image: mapImage(content.hero.image, defaults.hero.image),
      insetImage: mapImage(content.hero.insetImage, defaults.hero.insetImage),
      imageAlt: isLegacyImagePath(content.hero.image) ? defaults.hero.imageAlt : content.hero.imageAlt,
      insetImageAlt: isLegacyImagePath(content.hero.insetImage) ? defaults.hero.insetImageAlt : content.hero.insetImageAlt,
    },
    ritual: {
      ...content.ritual,
      image: mapImage(content.ritual.image, defaults.ritual.image),
      imageAlt: isLegacyImagePath(content.ritual.image) ? defaults.ritual.imageAlt : content.ritual.imageAlt,
      gallery:
        Array.isArray(content.ritual.gallery) && content.ritual.gallery.length > 0
          ? content.ritual.gallery.map((item, index) => ({
              src: mapImage(item.src, defaults.ritual.gallery[index]?.src ?? defaults.ritual.image),
              alt: item.alt || defaults.ritual.gallery[index]?.alt || defaults.ritual.imageAlt,
            }))
          : defaults.ritual.gallery,
    },
    origin: {
      ...content.origin,
      image: mapImage(content.origin.image, defaults.origin.image),
      imageAlt: isLegacyImagePath(content.origin.image) ? defaults.origin.imageAlt : content.origin.imageAlt,
      reefImage: mapImage(content.origin.reefImage, defaults.origin.reefImage),
      reefImageAlt: isLegacyImagePath(content.origin.reefImage) ? defaults.origin.reefImageAlt : content.origin.reefImageAlt,
    },
    kit: {
      ...content.kit,
      image: mapImage(content.kit.image, defaults.kit.image),
      imageAlt: isLegacyImagePath(content.kit.image) ? defaults.kit.imageAlt : content.kit.imageAlt,
    },
  }
}

function overlayEditorialCopy(content: SiteContent): SiteContent {
  const defaults = DEFAULT_SITE_CONTENT
  return {
    ...content,
    general: {
      ...content.general,
      announcementHighlight: defaults.general.announcementHighlight,
      announcementRest: defaults.general.announcementRest,
      essentialsEyebrow: defaults.general.essentialsEyebrow,
      essentialsTitle: defaults.general.essentialsTitle,
      essentialsTitleAccent: defaults.general.essentialsTitleAccent,
      essentialsIntro: defaults.general.essentialsIntro,
      essentialsAdvice: defaults.general.essentialsAdvice,
    },
    hero: {
      ...defaults.hero,
      secondaryMessage: content.hero.secondaryMessage || defaults.hero.secondaryMessage,
      primaryHref: content.hero.primaryHref || defaults.hero.primaryHref,
    },
    pillars: defaults.pillars,
    ritual: {
      ...defaults.ritual,
    },
    origin: {
      ...defaults.origin,
      reefMessage: content.origin.reefMessage || defaults.origin.reefMessage,
    },
    kit: {
      ...defaults.kit,
      price: content.kit.price,
      includes: content.kit.includes,
      whatsappMessage: content.kit.whatsappMessage || defaults.kit.whatsappMessage,
    },
    how_to_buy: {
      ...defaults.how_to_buy,
      paymentNote: content.how_to_buy.paymentNote || defaults.how_to_buy.paymentNote,
      ctaMessage: content.how_to_buy.ctaMessage || defaults.how_to_buy.ctaMessage,
    },
    faq: defaults.faq,
    footer: defaults.footer,
  }
}

/** Cambia solo las fotos legacy del contenido, para que /admin no apunte a archivos retirados. */
export function mapLegacyContentImages(content: SiteContent): SiteContent {
  return mapContentImages(content)
}

/**
 * Alinea fotos y copys de la tienda pública cuando Neon todavía guarda rutas o textos anteriores.
 * Conserva WhatsApp, redes y precios. No borra ni reescribe filas.
 */
export function refreshStorefrontContent(content: SiteContent): SiteContent {
  const mapped = mapContentImages(content)
  if (
    !containsMarker(contentHaystack(content), LEGACY_COPY_MARKERS) &&
    !LEGACY_IMAGE_PATHS.some((path) => contentHaystack(content).includes(path))
  ) {
    return mapped
  }
  return mapContentImages(overlayEditorialCopy(mapped))
}
