import assert from "node:assert/strict"
import { describe, it } from "node:test"
import {
  KIT_PATH,
  KIT_SLUG,
  buildKitPageJsonLd,
  buildProductPageJsonLd,
  findPublicProduct,
  kitMetaDescription,
  productMetaDescription,
  productPageTitle,
  publicCatalogProducts,
  publicSitemapPaths,
} from "./product-pages"
import type { KitContent, StoreProduct } from "./types"

function product(overrides: Partial<StoreProduct> = {}): StoreProduct {
  return {
    id: "aceite-cacay",
    slug: "aceite-cacay",
    name: "Aceite de Cacay 100% Puro",
    shortName: "Aceite de Cacay",
    num: "01",
    eyebrow: "100% puro · prensado en frío",
    size: "25 ml",
    caption: "Aceite de Cacay · 25 ml",
    imageAlt: "Aceite de Cacay UAY en frasco ámbar con gotero, junto a su caja verde con folio dorado.",
    paragraph:
      "Regenerador celular, 100% natural y no comedogénico. Su retinol vegetal — vitamina A, tres veces más concentrada que en la rosa mosqueta — junto con las vitaminas E y F (omega 3 y 6) estimula colágeno y elastina, atenúa manchas, cicatrices, estrías y líneas de expresión, y aporta luminosidad sin sensación grasa. Equilibra el pH y el sebo: también para piel sensible o con acné.",
    note: null,
    specs: [{ label: "Formato", value: "25 ml" }],
    whatsappMessage: "Hola UAY, quiero pedir el Aceite de Cacay 100% Puro (25 ml · $85.000 COP).",
    whatsappContext: "Pedido · Aceite de Cacay 100% Puro",
    price: 85000,
    stock: 10,
    lowStockThreshold: 5,
    image: "/images/uay-real-aceite-caja.jpg",
    images: ["/images/uay-real-aceite-caja.jpg"],
    isAvailable: true,
    isFeatured: true,
    isVisible: true,
    sortOrder: 1,
    ...overrides,
  }
}

function solar(overrides: Partial<StoreProduct> = {}): StoreProduct {
  return product({
    id: "protector-solar",
    slug: "protector-solar",
    name: "Protector Solar Mineral FPS 70",
    shortName: "Protector Solar Mineral",
    size: "50 ml",
    paragraph:
      "Protección de amplio espectro UVA + UVB, FPS 70. Filtros 100% minerales: óxido de zinc y dióxido de titanio non-nano. Textura liviana, toque seco y transparencia inmediata, sin rastro blanco ni acartonado. Enriquecido con vitamina E, rosa mosqueta y manteca de karité.",
    note: "Seguro para los arrecifes. Libre de oxibenzona y octinoxato. Biodegradable.",
    price: 75000,
    image: "/images/cream-swoosh.jpg",
    images: ["/images/cream-swoosh.jpg"],
    sortOrder: 2,
    ...overrides,
  })
}

const kit: KitContent = {
  eyebrow: "Kit UAY",
  title: "El ritual completo.",
  subtitle: "Un regalo con propósito.",
  description:
    "El protector mineral abre el día. El aceite de cacay cierra la noche. Juntos son un gesto entero: para ti, o para alguien a quien quieras cuidar con calma.",
  includes: [
    { name: "Protector Solar Mineral", when: "Día · FPS 70 · 50 ml", price: 75000 },
    { name: "Aceite de Cacay", when: "Noche · 100% puro · 25 ml", price: 85000 },
  ],
  priceLabel: "Los dos esenciales",
  price: 160000,
  cta: "Pedir el ritual",
  whatsappMessage: "Hola UAY, quiero el Kit UAY · El Ritual Completo: Protector Solar Mineral de día y Aceite de Cacay de noche.",
  image: "/images/uay-real-flatlay.jpg",
  imageAlt: "Flat lay del Kit UAY: protector solar mineral, aceite de cacay y caja sobre la bolsa de algodón.",
}

describe("public catalog pages", () => {
  it("incluye los dos esenciales visibles y excluye Lip Care y productos ocultos", () => {
    const visible = publicCatalogProducts([
      product(),
      solar(),
      product({ id: "oculto", slug: "oculto", isVisible: false }),
      product({ id: "lip-care", slug: "lip-care", name: "Lip Care", shortName: "Lip Care" }),
    ])

    assert.deepEqual(
      visible.map((item) => item.slug),
      ["aceite-cacay", "protector-solar"],
    )
    assert.equal(findPublicProduct([product(), solar()], "lip-care"), null)
    assert.equal(findPublicProduct([product({ slug: "oculto", isVisible: false })], "oculto"), null)
    assert.equal(findPublicProduct([product(), solar()], "no-existe"), null)
    assert.equal(findPublicProduct([product(), solar()], KIT_SLUG), null)
  })

  it("arma títulos y descripciones únicos con datos del catálogo", () => {
    const aceite = product()
    const protector = solar()
    const aceiteTitle = productPageTitle(aceite.name, aceite.size)
    const solarTitle = productPageTitle(protector.name, protector.size)
    const kitTitle = productPageTitle("Kit UAY")

    assert.equal(aceiteTitle, "Aceite de Cacay 100% Puro (25 ml) | UAY – Sabiduría Ancestral")
    assert.equal(solarTitle, "Protector Solar Mineral FPS 70 (50 ml) | UAY – Sabiduría Ancestral")
    assert.notEqual(aceiteTitle, solarTitle)
    assert.notEqual(aceiteTitle, kitTitle)

    const aceiteDescription = productMetaDescription(aceite)
    const solarDescription = productMetaDescription(protector)
    const kitDescription = kitMetaDescription(kit)
    assert.match(aceiteDescription, /Regenerador|100% natural/)
    assert.match(solarDescription, /FPS 70/)
    assert.match(kitDescription, /protector mineral|aceite de cacay/)
    assert.notEqual(aceiteDescription, solarDescription)
    assert.notEqual(aceiteDescription, kitDescription)
  })

  it("publica JSON-LD Product/Offer y BreadcrumbList sin reseñas ni políticas inventadas", () => {
    const productLd = buildProductPageJsonLd(product())
    const kitLd = buildKitPageJsonLd(kit)
    const serialized = JSON.stringify([productLd, kitLd])

    const productNode = productLd["@graph"][0]
    const productCrumbs = productLd["@graph"][1]
    const kitNode = kitLd["@graph"][0]
    const kitCrumbs = kitLd["@graph"][1]
    assert.equal(productNode["@type"], "Product")
    assert.equal(productNode.offers.price, "85000")
    assert.equal(productNode.offers.url, "https://uay-landing.vercel.app/productos/aceite-cacay")
    assert.equal(productCrumbs["@type"], "BreadcrumbList")
    assert.equal(productCrumbs.itemListElement[2].name, "Aceite de Cacay 100% Puro")
    assert.equal(kitNode.name, "Kit UAY")
    assert.equal(kitNode.offers.price, "160000")
    assert.equal(kitCrumbs.itemListElement[2].item, "https://uay-landing.vercel.app/productos/kit-uay")

    for (const forbidden of ["aggregateRating", "review", "shippingDetails", "hasMerchantReturnPolicy"]) {
      assert.equal(serialized.includes(forbidden), false)
    }
  })

  it("lista la portada, las fichas visibles y el Kit en el sitemap", () => {
    assert.deepEqual(publicSitemapPaths([product(), solar()]), [
      "/",
      "/productos/aceite-cacay",
      "/productos/protector-solar",
      KIT_PATH,
    ])
    assert.deepEqual(publicSitemapPaths([product(), solar({ isVisible: false })]), ["/", "/productos/aceite-cacay", KIT_PATH])
  })
})
