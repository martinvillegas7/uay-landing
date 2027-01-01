import { formatCOP } from "./format"
import type { KitContent, KitInclude, SiteContent, StoreProduct } from "./types"

/** Precios oficiales confirmados el 1 de enero de 2027. */
export const ACEITE_CACAY_PRICE = 95000
export const PROTECTOR_SOLAR_PRICE = 85000
export const KIT_UAY_PRICE = 160000

export const SHIPPING_FAQ_ANSWER =
  "Sí. Enviamos a toda Colombia. El costo varía según la zona o ciudad y se confirma por WhatsApp."

export const SHIPPING_ARRIVAL_TEXT =
  "Enviamos a toda Colombia. El costo varía según la zona o ciudad y se confirma por WhatsApp. Al recibirlo, el ritual cabe en dos gestos: mañana y noche."

export const SHIPPING_PAYMENT_NOTE =
  "Pagos por transferencia, Nequi, Daviplata y contra entrega en ciudades seleccionadas. Enviamos a toda Colombia; el costo varía según la zona o ciudad y se confirma por WhatsApp."

export const SHIPPING_PILLAR_TEXT =
  "Asesoría personalizada por WhatsApp. Enviamos a toda Colombia; el costo varía según la zona o ciudad y se confirma por WhatsApp."

const COP_AMOUNT = /\$\d{1,3}(?:\.\d{3})+/g

export function withCurrentPrice(message: string, price: number): string {
  if (!message) return message
  return message.replace(COP_AMOUNT, formatCOP(price))
}

export function kitSeparateTotal(kit: Pick<KitContent, "includes">): number {
  return kit.includes.reduce((sum, item) => sum + (Number(item.price) || 0), 0)
}

export function kitSavingsAmount(kit: Pick<KitContent, "includes" | "price">): number {
  return Math.max(0, kitSeparateTotal(kit) - (Number(kit.price) || 0))
}

function matchIncludeProduct(item: KitInclude, products: StoreProduct[]): StoreProduct | undefined {
  const name = item.name.trim().toLowerCase()
  if (!name) return undefined
  return products.find((product) => {
    const shortName = product.shortName.trim().toLowerCase()
    const fullName = product.name.trim().toLowerCase()
    return name === shortName || name === fullName || name.includes(shortName) || shortName.includes(name)
  })
}

function solarProduct(products: StoreProduct[]): StoreProduct | undefined {
  return products.find((product) => /protector|solar/i.test(`${product.slug} ${product.name} ${product.shortName}`))
}

function mentionsShipping(text: string): boolean {
  return /env[ií]os?|enviamos/i.test(text)
}

/** Alinea precios de WhatsApp, desglose del kit y textos de envío en la tienda pública. No escribe en la base. */
export function alignStorefrontProducts(products: StoreProduct[]): StoreProduct[] {
  return products.map((product) => ({
    ...product,
    whatsappMessage: withCurrentPrice(product.whatsappMessage, product.price),
  }))
}

export function alignStorefrontContent(content: SiteContent, products: StoreProduct[]): SiteContent {
  const alignedProducts = alignStorefrontProducts(products)
  const solar = solarProduct(alignedProducts)
  const kit: KitContent = {
    ...content.kit,
    includes: content.kit.includes.map((item) => {
      const match = matchIncludeProduct(item, alignedProducts)
      return match ? { ...item, price: match.price } : item
    }),
    whatsappMessage: content.kit.whatsappMessage,
  }

  return {
    ...content,
    origin: {
      ...content.origin,
      reefMessage: solar ? withCurrentPrice(content.origin.reefMessage, solar.price) : content.origin.reefMessage,
    },
    pillars: {
      ...content.pillars,
      items: content.pillars.items.map((item) =>
        mentionsShipping(`${item.title} ${item.text}`) ? { ...item, text: SHIPPING_PILLAR_TEXT } : item,
      ),
    },
    kit,
    how_to_buy: {
      ...content.how_to_buy,
      steps: content.how_to_buy.steps.map((step) =>
        mentionsShipping(step.text) ? { ...step, text: SHIPPING_ARRIVAL_TEXT } : step,
      ),
      paymentNote: mentionsShipping(content.how_to_buy.paymentNote)
        ? SHIPPING_PAYMENT_NOTE
        : content.how_to_buy.paymentNote,
    },
    faq: {
      ...content.faq,
      items: content.faq.items.map((item) =>
        mentionsShipping(`${item.question} ${item.answer}`) ? { ...item, answer: SHIPPING_FAQ_ANSWER } : item,
      ),
    },
  }
}
