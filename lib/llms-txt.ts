import { WHATSAPP_DISPLAY, WHATSAPP_PHONE } from "@/lib/catalog"
import { formatCOP } from "@/lib/format"
import { KIT_PATH, productPath, publicCatalogProducts } from "@/lib/product-pages"
import { kitSavingsAmount, kitSeparateTotal } from "@/lib/pricing"
import { SITE_NAME, SITE_URL } from "@/lib/site"
import type { SiteContent, StoreProduct } from "@/lib/types"

function productBlock(product: StoreProduct): string {
  const specs = product.specs.map((spec) => `  - ${spec.label}: ${spec.value}`).join("\n")
  const availability = !product.isAvailable || product.stock <= 0 ? "Agotado" : "Disponible"
  return [
    `### ${product.name}`,
    "",
    `- Precio: ${formatCOP(product.price)} COP`,
    `- Formato: ${product.size || "No especificado"}`,
    `- Disponibilidad: ${availability}`,
    `- Resumen: ${product.paragraph ?? product.eyebrow}`,
    product.note ? `- Nota: ${product.note}` : null,
    specs ? `- Ficha:\n${specs}` : null,
    `- Ficha pública: ${SITE_URL}${productPath(product.slug)}`,
    `- Pedido: ${SITE_URL}/#productos`,
  ]
    .filter(Boolean)
    .join("\n")
}

export function buildLlmsTxt(products: StoreProduct[], content: SiteContent): string {
  const catalog = publicCatalogProducts(products)
  const phone = content.general.whatsappDisplay || WHATSAPP_DISPLAY
  const phoneDigits = (content.general.whatsappNumber || WHATSAPP_PHONE).replace(/\D/g, "") || WHATSAPP_PHONE
  const instagramHandle = content.general.instagramHandle.replace(/^@/, "")
  const kit = content.kit
  const faq = content.faq.items
    .map((item) => `### ${item.question}\n\n${item.answer}`)
    .join("\n\n")

  const productSections = catalog.map(productBlock).join("\n\n")
  const kitIncludes = kit.includes
    .map((item) => `- ${item.name} (${item.when}): ${formatCOP(item.price)} COP`)
    .join("\n")

  return `# ${SITE_NAME}

> Cosmética consciente en Colombia, con origen en Medellín y envíos a todo el país. Ritual de día y noche: Protector Solar Mineral FPS 70 y Aceite de Cacay 100% puro. Pedidos y asesoría por WhatsApp.

Base URL: ${SITE_URL}/

UAY – Sabiduría Ancestral formula un ritual simple de cuidado facial. El protector mineral cierra la mañana. El aceite de cacay cierra la noche. El Kit UAY reúne ambos esenciales.

Idioma: español de Colombia (es-CO).
Moneda: peso colombiano (COP).
Canal único de pedido: WhatsApp ${phone} (https://wa.me/${phoneDigits}).
Instagram: @${instagramHandle} (${content.general.instagramUrl}).
Beacons: ${content.general.beaconsUrl}.

No hay otras líneas de producto activas en esta web. El catálogo público se limita a los esenciales y al Kit UAY.
No hay Lip Care ni otras referencias de producto en el catálogo público.

## Identidad

- Marca: UAY – Sabiduría Ancestral.
- Origen: Medellín, Antioquia, Colombia.
- Área de servicio: toda Colombia.
- Propuesta: menos pasos, más intención. Un ritual de día y noche.
- Pedido y asesoría: un solo WhatsApp, ${phone}.
- No hay tienda con carrito: el pedido se confirma por WhatsApp.

## Productos activos

${productSections}

### Kit UAY

- Precio: ${formatCOP(kit.price)} COP
- Por separado: ${formatCOP(kitSeparateTotal(kit))} COP
- Ahorro: ${formatCOP(kitSavingsAmount(kit))} COP
- Qué incluye:
${kitIncludes}
- Resumen: ${kit.description}
- Ficha pública: ${SITE_URL}${KIT_PATH}
- Pedido: ${SITE_URL}/#kit

## Ingredientes clave y beneficios

- Aceite de Cacay 100% puro, prensado en frío. Retinol natural (vitamina A), vitaminas E y F (omega 3 y 6). Regenerador, no comedogénico, equilibra pH y sebo.
- Protector Solar Mineral FPS 70. Filtros 100% minerales non-nano: óxido de zinc y dióxido de titanio. Amplio espectro UVA + UVB. Enriquecido con vitamina E, rosa mosqueta y manteca de karité.
- Compromiso con los arrecifes: libre de oxibenzona y octinoxato, biodegradable, pensado para no dañar el coral.

## Modo de uso

- Día: Protector Solar Mineral FPS 70 como último paso de la mañana. Reaplicar cada 2 o 3 horas si hay exposición al sol.
- Noche: unas gotas de Aceite de Cacay sobre el rostro limpio, con movimientos suaves.

## Envíos y pagos

- Envíos a toda Colombia. El costo varía según la zona o ciudad y se confirma por WhatsApp.
- Pagos: transferencia, Nequi, Daviplata y contra entrega en ciudades seleccionadas.
- No hay en esta web una tarifa fija de envío. El costo se confirma por WhatsApp al hacer el pedido.

## Preguntas frecuentes

${faq}

## Canales oficiales

- [Sitio oficial](${SITE_URL}/): landing con catálogo, ritual, origen y FAQ.
- [WhatsApp](https://wa.me/${phoneDigits}): pedidos y asesoría, ${phone}.
- [Instagram](${content.general.instagramUrl}): @${instagramHandle}.
- [Beacons](${content.general.beaconsUrl}): enlaces oficiales de la marca.
- [Catálogo](${SITE_URL}/#productos): Aceite de Cacay y Protector Solar Mineral FPS 70.
${catalog.map((product) => `- [${product.name}](${SITE_URL}${productPath(product.slug)}): ficha pública.`).join("\n")}
- [Kit UAY](${SITE_URL}${KIT_PATH}): ficha pública del ritual completo de día y noche.
- [Kit UAY en la portada](${SITE_URL}/#kit): ritual completo de día y noche.
- [Preguntas frecuentes](${SITE_URL}/#faq): uso, envíos y pagos.

## Recursos para buscadores

- [Sitemap](${SITE_URL}/sitemap.xml)
- [Robots](${SITE_URL}/robots.txt)
- [llms.txt](${SITE_URL}/llms.txt)
- Imagen para compartir: ${SITE_URL}/opengraph-image.jpg (1200×630).
`
}
