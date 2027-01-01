import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { DEFAULT_SITE_CONTENT } from "./default-content"
import { buildLlmsTxt } from "./llms-txt"
import {
  ACEITE_CACAY_PRICE,
  KIT_UAY_PRICE,
  PROTECTOR_SOLAR_PRICE,
  SHIPPING_FAQ_ANSWER,
  alignStorefrontContent,
  alignStorefrontProducts,
  kitSavingsAmount,
  kitSeparateTotal,
  withCurrentPrice,
} from "./pricing"
import { DEFAULT_PRODUCTS } from "./products"
import type { StoreProduct } from "./types"

function asStoreProduct(seed: (typeof DEFAULT_PRODUCTS)[number]): StoreProduct {
  return { ...seed }
}

describe("official prices", () => {
  it("deja el catálogo de respaldo en 95000, 85000 y kit 160000", () => {
    const aceite = DEFAULT_PRODUCTS.find((product) => product.slug === "aceite-cacay")
    const solar = DEFAULT_PRODUCTS.find((product) => product.slug === "protector-solar")
    assert.equal(aceite?.price, ACEITE_CACAY_PRICE)
    assert.equal(solar?.price, PROTECTOR_SOLAR_PRICE)
    assert.equal(DEFAULT_SITE_CONTENT.kit.price, KIT_UAY_PRICE)
    assert.deepEqual(
      DEFAULT_SITE_CONTENT.kit.includes.map((item) => item.price),
      [PROTECTOR_SOLAR_PRICE, ACEITE_CACAY_PRICE],
    )
    assert.equal(kitSeparateTotal(DEFAULT_SITE_CONTENT.kit), 180000)
    assert.equal(kitSavingsAmount(DEFAULT_SITE_CONTENT.kit), 20000)
    assert.match(aceite?.whatsappMessage ?? "", /\$95\.000/)
    assert.match(solar?.whatsappMessage ?? "", /\$85\.000/)
  })

  it("reescribe precios viejos en mensajes de WhatsApp y en el desglose del kit", () => {
    const staleProducts = DEFAULT_PRODUCTS.map((product) =>
      asStoreProduct({
        ...product,
        price: product.slug === "aceite-cacay" ? 95000 : 85000,
        whatsappMessage:
          product.slug === "aceite-cacay"
            ? "Hola UAY, quiero pedir el Aceite de Cacay 100% Puro (25 ml · $85.000 COP)."
            : "Hola UAY, quiero pedir el Protector Solar Mineral FPS 70 (50 ml · $75.000 COP).",
      }),
    )
    const staleContent = {
      ...DEFAULT_SITE_CONTENT,
      origin: {
        ...DEFAULT_SITE_CONTENT.origin,
        reefMessage: "Hola UAY, quiero pedir el Protector Solar Mineral FPS 70 (50 ml · $75.000 COP).",
      },
      kit: {
        ...DEFAULT_SITE_CONTENT.kit,
        includes: [
          { name: "Protector Solar Mineral", when: "Día · FPS 70 · 50 ml", price: 75000 },
          { name: "Aceite de Cacay", when: "Noche · 100% puro · 25 ml", price: 85000 },
        ],
      },
      faq: {
        ...DEFAULT_SITE_CONTENT.faq,
        items: DEFAULT_SITE_CONTENT.faq.items.map((item) =>
          item.question.includes("envíos")
            ? { ...item, answer: "Sí, a todo el país. Cuando confirmas por WhatsApp te indicamos el costo y el tiempo según tu ciudad." }
            : item,
        ),
      },
    }

    const products = alignStorefrontProducts(staleProducts)
    const content = alignStorefrontContent(staleContent, products)

    assert.equal(withCurrentPrice(staleProducts[0].whatsappMessage, 95000), DEFAULT_PRODUCTS[0].whatsappMessage)
    assert.match(products[0].whatsappMessage, /\$95\.000/)
    assert.match(products[1].whatsappMessage, /\$85\.000/)
    assert.doesNotMatch(products[0].whatsappMessage, /\$85\.000/)
    assert.doesNotMatch(products[1].whatsappMessage, /\$75\.000/)
    assert.match(content.origin.reefMessage, /\$85\.000/)
    assert.deepEqual(
      content.kit.includes.map((item) => item.price),
      [85000, 95000],
    )
    assert.equal(content.faq.items.find((item) => item.question.includes("envíos"))?.answer, SHIPPING_FAQ_ANSWER)
  })

  it("publica en llms.txt los precios oficiales, el ahorro del kit y el envío por zona", () => {
    const products = alignStorefrontProducts(DEFAULT_PRODUCTS.map(asStoreProduct))
    const content = alignStorefrontContent(DEFAULT_SITE_CONTENT, products)
    const text = buildLlmsTxt(products, content)

    assert.match(text, /Aceite de Cacay 100% Puro[\s\S]*Precio: \$95\.000 COP/)
    assert.match(text, /Protector Solar Mineral FPS 70[\s\S]*Precio: \$85\.000 COP/)
    assert.match(text, /Kit UAY[\s\S]*Precio: \$160\.000 COP/)
    assert.match(text, /Por separado: \$180\.000 COP/)
    assert.match(text, /Ahorro: \$20\.000 COP/)
    assert.match(text, /El costo varía según la zona o ciudad y se confirma por WhatsApp/)
    assert.doesNotMatch(text, /discrepan/i)
    assert.doesNotMatch(text, /\$75\.000/)
    assert.doesNotMatch(text, /tiempo según tu ciudad/)
    assert.equal(text.includes("shippingDetails"), false)
    assert.equal(text.includes("aggregateRating"), false)
  })
})
