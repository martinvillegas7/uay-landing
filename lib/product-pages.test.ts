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
  sitemapLastModified,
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
    imageAlt: "Frasco y caja del Aceite de Cacay UAY sobre una tabla de madera",
    paragraph:
      "Unas gotas doradas, prensadas en frío, para cerrar el día. El aceite de cacay nutre, suaviza y aporta luminosidad, con una textura que se absorbe sin sensación pesada. Un cuidado reconfortante, también para piel sensible.",
    note: null,
    specs: [{ label: "Formato", value: "25 ml" }],
    whatsappMessage: "Hola UAY, quiero pedir el Aceite de Cacay 100% Puro (25 ml · $95.000 COP).",
    whatsappContext: "Pedido · Aceite de Cacay 100% Puro",
    price: 95000,
    stock: 10,
    lowStockThreshold: 5,
    image: "/images/uay-aceite-cacay-madera.jpg",
    images: ["/images/uay-aceite-cacay-madera.jpg", "/images/uay-aceite-cacay-madera-horizontal.jpg"],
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
    note: "Libre de oxibenzona y octinoxato.",
    price: 85000,
    image: "/images/uay-hero-productos-piedra.jpg",
    images: ["/images/uay-hero-productos-piedra.jpg", "/images/uay-protector-solar-caja.jpg"],
    sortOrder: 2,
    ...overrides,
  })
}

const kit: KitContent = {
  eyebrow: "Kit UAY",
  title: "Una semilla. Dos rituales.",
  subtitle: "Para ti o para regalar.",
  description:
    "Lleva el Protector Solar Mineral FPS 70 de 50 ml y el Aceite de Cacay 100% Puro de 25 ml. Protección para empezar el día y unas gotas de aceite para despedirlo.",
  includes: [
    { name: "Protector Solar Mineral", when: "Día · FPS 70 · 50 ml", price: 85000 },
    { name: "Aceite de Cacay", when: "Noche · 100% puro · 25 ml", price: 95000 },
  ],
  priceLabel: "Los dos esenciales",
  price: 160000,
  cta: "Pedir el ritual",
  whatsappMessage: "Hola UAY, quiero el Kit UAY · El Ritual Completo: Protector Solar Mineral de día y Aceite de Cacay de noche.",
  image: "/images/uay-kit-caja-abierta.jpg",
  imageAlt: "Kit UAY en una caja abierta con Aceite de Cacay y Protector Solar Mineral",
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
    assert.match(aceiteDescription, /nutre|luminosidad|cacay/)
    assert.match(solarDescription, /FPS 70/)
    assert.match(kitDescription, /Protector Solar Mineral|Aceite de Cacay/)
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
    assert.equal(productNode.offers.price, "95000")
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

  it("usa updatedAt del producto como lastmod y no la hora de generación", () => {
    const aceiteUpdated = "2026-11-04T10:00:00.000Z"
    const solarUpdated = "2026-12-20T18:30:00.000Z"
    const products = [
      product({ createdAt: "2026-10-01T00:00:00.000Z", updatedAt: aceiteUpdated }),
      solar({ createdAt: "2026-10-02T00:00:00.000Z", updatedAt: solarUpdated }),
    ]
    const before = Date.now()

    assert.equal(sitemapLastModified("/productos/aceite-cacay", products)?.toISOString(), aceiteUpdated)
    assert.equal(sitemapLastModified("/productos/protector-solar", products)?.toISOString(), solarUpdated)
    assert.equal(sitemapLastModified("/", products)?.toISOString(), solarUpdated)
    assert.equal(sitemapLastModified(KIT_PATH, products)?.toISOString(), solarUpdated)

    const firstPass = publicSitemapPaths(products).map((path) => sitemapLastModified(path, products)?.toISOString())
    const secondPass = publicSitemapPaths(products).map((path) => sitemapLastModified(path, products)?.toISOString())
    assert.deepEqual(firstPass, secondPass)
    for (const value of firstPass) {
      assert.ok(value)
      assert.ok(Date.parse(value) < before)
    }
  })

  it("cae a createdAt si el producto no trae updatedAt", () => {
    const createdAt = "2026-09-15T08:00:00.000Z"
    const products = [product({ createdAt, updatedAt: null }), solar({ createdAt: null, updatedAt: null })]

    assert.equal(sitemapLastModified("/productos/aceite-cacay", products)?.toISOString(), createdAt)
    assert.equal(sitemapLastModified("/productos/protector-solar", products), undefined)
    assert.equal(sitemapLastModified("/", products)?.toISOString(), createdAt)
    assert.equal(sitemapLastModified(KIT_PATH, products)?.toISOString(), createdAt)
  })

  it("omite lastmod cuando el catálogo de respaldo no trae fechas", () => {
    const products = [product(), solar()]
    for (const path of publicSitemapPaths(products)) {
      assert.equal(sitemapLastModified(path, products), undefined)
    }
  })
})
