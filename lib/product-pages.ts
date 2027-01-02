import { isSoldOut } from "./format"
import { absoluteUrl, isLipCareProduct, SITE_LANGUAGE, SITE_NAME, SITE_URL } from "./site"
import type { KitContent, StoreProduct } from "./types"

export const KIT_SLUG = "kit-uay"
export const KIT_NAME = "Kit UAY"
export const KIT_PATH = `/productos/${KIT_SLUG}`

const ORG_ID = `${SITE_URL}/#organization`
const BRAND_ID = `${SITE_URL}/#brand`

export function productPath(slug: string): string {
  return `/productos/${slug}`
}

export function isPublicCatalogProduct(product: StoreProduct): boolean {
  return Boolean(product.slug) && product.isVisible && !isLipCareProduct(product) && product.slug !== KIT_SLUG
}

export function publicCatalogProducts(products: StoreProduct[]): StoreProduct[] {
  return products.filter(isPublicCatalogProduct)
}

export function findPublicProduct(products: StoreProduct[], slug: string): StoreProduct | null {
  if (!slug || slug === KIT_SLUG) return null
  return publicCatalogProducts(products).find((product) => product.slug === slug) ?? null
}

export function productPageTitle(name: string, size?: string): string {
  const label = size ? `${name} (${size})` : name
  return `${label} | ${SITE_NAME}`
}

export function clipMetaDescription(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, " ").trim()
  if (clean.length <= max) return clean
  const sliced = clean.slice(0, max - 1)
  const lastSpace = sliced.lastIndexOf(" ")
  return `${(lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).trim()}…`
}

export function productMetaDescription(product: StoreProduct): string {
  const source = [product.paragraph, product.note, product.eyebrow, product.size].filter(Boolean).join(" ")
  return clipMetaDescription(source || `${product.name}${product.size ? ` · ${product.size}` : ""}`)
}

export function kitMetaDescription(kit: KitContent): string {
  return clipMetaDescription(kit.description || KIT_NAME)
}

export function productImageAlt(product: StoreProduct): string {
  return product.imageAlt || `${product.name} de UAY Sabiduría Ancestral`
}

export function kitImageAlt(kit: KitContent): string {
  return kit.imageAlt || "Kit UAY: protector solar mineral y aceite de cacay"
}

function offerNode(price: number, url: string, available: boolean) {
  return {
    "@type": "Offer",
    priceCurrency: "COP",
    price: String(Math.round(price)),
    availability: available ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    itemCondition: "https://schema.org/NewCondition",
    url,
    seller: { "@id": ORG_ID },
    areaServed: {
      "@type": "Country",
      name: "Colombia",
    },
  }
}

function breadcrumbNode(pageUrl: string, pageName: string) {
  return {
    "@type": "BreadcrumbList",
    "@id": `${pageUrl}#breadcrumb`,
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Inicio",
        item: SITE_URL,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Productos",
        item: `${SITE_URL}/#productos`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: pageName,
        item: pageUrl,
      },
    ],
  }
}

export function buildProductPageJsonLd(product: StoreProduct) {
  const path = productPath(product.slug)
  const url = absoluteUrl(path)
  const images = (product.images.length > 0 ? product.images : [product.image]).filter(Boolean).map((src) => absoluteUrl(src))

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        "@id": `${url}#product`,
        name: product.name,
        description: [product.paragraph, product.note].filter(Boolean).join(" ") || product.name,
        image: images,
        sku: product.slug || product.id,
        brand: { "@id": BRAND_ID },
        size: product.size || undefined,
        url,
        inLanguage: SITE_LANGUAGE,
        offers: offerNode(product.price, url, !isSoldOut(product)),
      },
      breadcrumbNode(url, product.name),
    ],
  }
}

export function buildKitPageJsonLd(kit: KitContent) {
  const url = absoluteUrl(KIT_PATH)
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        "@id": `${url}#product`,
        name: KIT_NAME,
        description: kit.description,
        image: absoluteUrl(kit.image),
        sku: KIT_SLUG,
        brand: { "@id": BRAND_ID },
        url,
        inLanguage: SITE_LANGUAGE,
        offers: offerNode(kit.price, url, true),
      },
      breadcrumbNode(url, KIT_NAME),
    ],
  }
}

export function publicSitemapPaths(products: StoreProduct[]): string[] {
  return ["/", ...publicCatalogProducts(products).map((product) => productPath(product.slug)), KIT_PATH]
}

function parseStableDate(value: string | Date | null | undefined): Date | undefined {
  if (value == null || value === "") return undefined
  const date = value instanceof Date ? new Date(value.getTime()) : new Date(value)
  return Number.isNaN(date.getTime()) ? undefined : date
}

/** Fecha de contenido del producto: `updatedAt`, o `createdAt` si no hay actualización. */
export function productContentDate(product: StoreProduct): Date | undefined {
  return parseStableDate(product.updatedAt) ?? parseStableDate(product.createdAt)
}

function latestPublicProductDate(products: StoreProduct[]): Date | undefined {
  let latest: Date | undefined
  for (const product of publicCatalogProducts(products)) {
    const date = productContentDate(product)
    if (!date) continue
    if (!latest || date.getTime() > latest.getTime()) latest = date
  }
  return latest
}

/**
 * lastmod estable para una URL del sitemap.
 * Fichas: fecha del producto. Portada y kit: la más reciente de los productos públicos.
 * Sin fechas fiables (respaldo estático) se omite lastmod.
 */
export function sitemapLastModified(path: string, products: StoreProduct[]): Date | undefined {
  if (path === "/" || path === KIT_PATH) return latestPublicProductDate(products)
  const product = publicCatalogProducts(products).find((item) => productPath(item.slug) === path)
  return product ? productContentDate(product) : latestPublicProductDate(products)
}
