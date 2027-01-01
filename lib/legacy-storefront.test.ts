import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { DEFAULT_SITE_CONTENT } from "./default-content"
import {
  isLegacyImagePath,
  mapLegacyContentImages,
  mapLegacyProductImages,
  refreshStorefrontContent,
  refreshStorefrontProduct,
} from "./legacy-storefront"
import { DEFAULT_PRODUCTS } from "./products"
import { buildStructuredData } from "./structured-data"
import type { SiteContent, StoreProduct } from "./types"

function asStoreProduct(seed: (typeof DEFAULT_PRODUCTS)[number]): StoreProduct {
  return { ...seed }
}

const staleAceite: StoreProduct = {
  ...asStoreProduct(DEFAULT_PRODUCTS[0]),
  image: "/images/uay-real-aceite-caja.jpg",
  images: ["/images/uay-real-aceite-caja.jpg"],
  paragraph:
    "Regenerador celular, 100% natural. Atenúa manchas, cicatrices, estrías y líneas de expresión. También para piel sensible o con acné.",
  specs: [{ label: "Acción", value: "Colágeno, elastina, manchas, cicatrices y líneas" }],
}

const staleSolar: StoreProduct = {
  ...asStoreProduct(DEFAULT_PRODUCTS[1]),
  image: "/images/cream-swoosh.jpg",
  images: ["/images/cream-swoosh.jpg"],
  note: "Seguro para los arrecifes. Libre de oxibenzona y octinoxato. Biodegradable.",
}

function staleContent(): SiteContent {
  return {
    ...DEFAULT_SITE_CONTENT,
    hero: {
      ...DEFAULT_SITE_CONTENT.hero,
      subtitle: "Protector solar mineral y aceite de cacay prensado en frío. Menos pasos, más intención.",
      image: "/images/uay-real-aceite-caja.jpg",
      insetImage: "/images/uay-real-flatlay.jpg",
    },
    ritual: {
      ...DEFAULT_SITE_CONTENT.ritual,
      title: "El cuidado personal",
      titleMiddle: "es un acto",
      titleAccent: "sagrado.",
      image: "/images/hands-oil-drop.jpg",
      closing: "Menos pasos. Más intención.",
    },
    origin: {
      ...DEFAULT_SITE_CONTENT.origin,
      title: "Cacay,",
      titleAccent: "oro líquido.",
      image: "/images/leaf-macro-green.jpg",
      reefTitle: "Una declaración de amor a tu piel y al",
      reefImage: "/images/reef-aerial-wide.jpg",
    },
    kit: {
      ...DEFAULT_SITE_CONTENT.kit,
      image: "/images/uay-real-flatlay.jpg",
    },
  }
}

describe("legacy storefront refresh", () => {
  it("reconoce las fotos de stock y las editadas con IA", () => {
    assert.equal(isLegacyImagePath("/images/cream-swoosh.jpg"), true)
    assert.equal(isLegacyImagePath("/images/uay-hero-productos-piedra.jpg"), false)
  })

  it("cambia fotos legacy del catálogo sin tocar precio ni stock", () => {
    const aceite = mapLegacyProductImages(staleAceite)
    const solar = mapLegacyProductImages(staleSolar)
    assert.equal(aceite.image, "/images/uay-aceite-cacay-madera.jpg")
    assert.deepEqual(aceite.images, [
      "/images/uay-aceite-cacay-madera.jpg",
      "/images/uay-aceite-cacay-madera-horizontal.jpg",
    ])
    assert.equal(solar.image, "/images/uay-hero-productos-piedra.jpg")
    assert.equal(aceite.price, staleAceite.price)
    assert.equal(aceite.stock, staleAceite.stock)
    assert.match(aceite.paragraph ?? "", /Regenerador celular/)
  })

  it("en la tienda pública retira claims cercanos a lo médico y usa las fotos reales", () => {
    const aceite = refreshStorefrontProduct(staleAceite)
    const solar = refreshStorefrontProduct(staleSolar)
    assert.equal(aceite.image, DEFAULT_PRODUCTS[0].image)
    assert.equal(solar.image, DEFAULT_PRODUCTS[1].image)
    assert.doesNotMatch(aceite.paragraph ?? "", /regenerador|cicatrices|estrías|acné/i)
    assert.match(aceite.paragraph ?? "", /nutre|suaviza|luminosidad/)
    assert.doesNotMatch(solar.note ?? "", /biodegradable|arrecifes/i)
    assert.match(solar.paragraph ?? "", /FPS 70/)
    assert.match(solar.paragraph ?? "", /óxido de zinc|oxido de zinc/)
  })

  it("si Neon guarda copys e imágenes anteriores, la portada muestra el refresh sin perder el WhatsApp", () => {
    const refreshed = refreshStorefrontContent(staleContent())
    assert.equal(refreshed.hero.titleAccent, "raíz.")
    assert.equal(refreshed.hero.subtitle, "Para el sol del día. Para la calma de la noche.")
    assert.equal(refreshed.hero.image, "/images/uay-hero-productos-piedra.jpg")
    assert.equal(refreshed.ritual.titleAccent, "a ti.")
    assert.equal(refreshed.origin.eyebrow, "De la semilla a tu piel.")
    assert.equal(refreshed.origin.titleAccent, "todo empieza en una semilla.")
    assert.equal(refreshed.origin.reefTitle, "Días de mar,")
    assert.equal(refreshed.kit.image, "/images/uay-kit-caja-abierta.jpg")
    assert.equal(refreshed.ritual.image, "/images/uay-ritual-gota-aceite-horizontal.jpg")
    assert.equal(refreshed.origin.reefImage, "/images/uay-naturaleza-terraza-horizontal.jpg")
    assert.equal(refreshed.general.whatsappNumber, DEFAULT_SITE_CONTENT.general.whatsappNumber)
    assert.equal(refreshed.kit.price, DEFAULT_SITE_CONTENT.kit.price)
    const haystack = JSON.stringify(refreshed).toLowerCase()
    for (const banned of ["menos pasos", "acto sagrado", "oro líquido", "regenerador", "cicatrices"]) {
      assert.equal(haystack.includes(banned), false)
    }
  })

  it("el admin solo remapea fotos legacy y deja el copy guardado", () => {
    const mapped = mapLegacyContentImages(staleContent())
    assert.equal(mapped.hero.image, "/images/uay-hero-productos-piedra.jpg")
    assert.match(mapped.hero.subtitle, /Menos pasos/)
  })

  it("el JSON-LD usa el eslogan nuevo y la foto real del hero", () => {
    const data = buildStructuredData(DEFAULT_PRODUCTS.map(asStoreProduct), DEFAULT_SITE_CONTENT)
    const serialized = JSON.stringify(data)
    assert.match(serialized, /Vuelve a la raíz/)
    assert.match(serialized, /uay-hero-productos-piedra\.jpg/)
    assert.doesNotMatch(serialized, /Menos pasos/)
    assert.doesNotMatch(serialized, /uay-real-aceite-caja/)
  })
})
