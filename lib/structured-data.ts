import { WHATSAPP_DISPLAY, WHATSAPP_PHONE } from "@/lib/catalog"
import { isSoldOut } from "@/lib/format"
import { absoluteUrl, isLipCareProduct, OG_IMAGE, SITE_DESCRIPTION, SITE_LANGUAGE, SITE_NAME, SITE_URL } from "@/lib/site"
import type { SiteContent, StoreProduct } from "@/lib/types"

const ORG_ID = `${SITE_URL}/#organization`
const BRAND_ID = `${SITE_URL}/#brand`
const WEBSITE_ID = `${SITE_URL}/#website`

function publicProducts(products: StoreProduct[]): StoreProduct[] {
  return products.filter((product) => product.isVisible && !isLipCareProduct(product))
}

function productOffer(price: number, url: string, available: boolean) {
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

function productNode(product: StoreProduct) {
  const url = `${SITE_URL}/#productos`
  const image = absoluteUrl(product.image)
  return {
    "@type": "Product",
    "@id": `${SITE_URL}/#producto-${product.slug || product.id}`,
    name: product.name,
    description: [product.paragraph, product.note].filter(Boolean).join(" "),
    image,
    sku: product.slug || product.id,
    brand: { "@id": BRAND_ID },
    size: product.size || undefined,
    offers: productOffer(product.price, url, !isSoldOut(product)),
  }
}

export function buildStructuredData(products: StoreProduct[], content: SiteContent) {
  const catalog = publicProducts(products)
  const instagram = content.general.instagramUrl
  const beacons = content.general.beaconsUrl
  const phone = content.general.whatsappNumber || WHATSAPP_PHONE
  const phoneDisplay = content.general.whatsappDisplay || WHATSAPP_DISPLAY
  const whatsappUrl = `https://wa.me/${phone.replace(/\D/g, "") || WHATSAPP_PHONE}`

  const kit = content.kit
  const kitUrl = `${SITE_URL}/#kit`
  const kitProduct = {
    "@type": "Product",
    "@id": `${SITE_URL}/#kit-uay`,
    name: "Kit UAY",
    description: kit.description,
    image: absoluteUrl(kit.image),
    sku: "kit-uay",
    brand: { "@id": BRAND_ID },
    offers: productOffer(kit.price, kitUrl, true),
  }

  const itemListElements = [
    ...catalog.map((product, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${SITE_URL}/#productos`,
      item: { "@id": `${SITE_URL}/#producto-${product.slug || product.id}` },
    })),
    {
      "@type": "ListItem",
      position: catalog.length + 1,
      url: kitUrl,
      item: { "@id": `${SITE_URL}/#kit-uay` },
    },
  ]

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORG_ID,
        name: SITE_NAME,
        alternateName: ["UAY", "UAY · Sabiduría Ancestral", "UAY Sabiduría Ancestral"],
        url: SITE_URL,
        logo: absoluteUrl("/images/logo-dark.png"),
        image: [absoluteUrl(OG_IMAGE.url), absoluteUrl("/images/uay-real-aceite-caja.jpg")],
        description: SITE_DESCRIPTION,
        slogan: "Menos pasos. Más intención.",
        knowsAbout: [
          "Aceite de Cacay",
          "Protector Solar Mineral FPS 70",
          "Cosmética consciente",
          "Cuidado facial",
        ],
        brand: { "@id": BRAND_ID },
        areaServed: {
          "@type": "Country",
          name: "Colombia",
        },
        address: {
          "@type": "PostalAddress",
          addressLocality: "Medellín",
          addressRegion: "Antioquia",
          addressCountry: "CO",
        },
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer service",
          telephone: phoneDisplay,
          url: whatsappUrl,
          availableLanguage: ["Spanish", "es-CO"],
          areaServed: "CO",
        },
        sameAs: [instagram, beacons, whatsappUrl].filter(Boolean),
      },
      {
        "@type": "Brand",
        "@id": BRAND_ID,
        name: SITE_NAME,
        url: SITE_URL,
        logo: absoluteUrl("/images/logo-dark.png"),
        description: SITE_DESCRIPTION,
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: SITE_URL,
        name: SITE_NAME,
        description: SITE_DESCRIPTION,
        inLanguage: SITE_LANGUAGE,
        publisher: { "@id": ORG_ID },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${SITE_URL}/#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Inicio",
            item: SITE_URL,
          },
        ],
      },
      {
        "@type": "ItemList",
        "@id": `${SITE_URL}/#catalogo`,
        name: "Esenciales UAY",
        numberOfItems: itemListElements.length,
        itemListElement: itemListElements,
      },
      ...catalog.map(productNode),
      kitProduct,
      {
        "@type": "FAQPage",
        "@id": `${SITE_URL}/#faq`,
        url: `${SITE_URL}/#faq`,
        inLanguage: SITE_LANGUAGE,
        mainEntity: content.faq.items.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
    ],
  }
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c")
}
