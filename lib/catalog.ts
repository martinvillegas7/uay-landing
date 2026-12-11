export const WHATSAPP_LINES = [
  {
    id: "linea-1",
    label: "Línea de atención 1",
    display: "310 504 6813",
    full: "+57 310 504 6813",
    phone: "573105046813",
  },
  {
    id: "linea-2",
    label: "Línea de atención 2",
    display: "311 321 8772",
    full: "+57 311 321 8772",
    phone: "573113218772",
  },
] as const

export const INSTAGRAM_URL = "https://www.instagram.com/uay_sabiduria_ancestral/"
export const INSTAGRAM_HANDLE = "@uay_sabiduria_ancestral"
export const BEACONS_URL = "https://beacons.ai/uay_sabiduria_ancestral"

export type WhatsAppDetail = {
  message: string
  context: string
}

export const WHATSAPP_EVENT = "uay:open-whatsapp"

export function openWhatsApp(detail: WhatsAppDetail) {
  if (typeof window === "undefined") return
  window.dispatchEvent(new CustomEvent<WhatsAppDetail>(WHATSAPP_EVENT, { detail }))
}

export function whatsAppHref(phone: string, message: string) {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
}

export const messages = {
  order: "Hola UAY, quiero hacer un pedido.",
  advice: "Hola UAY, quiero asesoría personalizada para mi piel.",
  aceite:
    "Hola UAY, quiero pedir el Aceite de Cacay 100% Puro (25 ml · $85.000 COP).",
  solar:
    "Hola UAY, quiero pedir el Protector Solar Mineral FPS 70 (50 ml · $75.000 COP).",
  kit: "Hola UAY, quiero el Kit UAY · El Ritual Completo: Protector Solar Mineral de día y Aceite de Cacay de noche.",
} as const

export const navLinks = [
  { name: "Productos", href: "#productos" },
  { name: "El Ritual", href: "#ritual" },
  { name: "Ingredientes", href: "#ingredientes" },
  { name: "Kit UAY", href: "#kit" },
  { name: "FAQ", href: "#faq" },
] as const

export const pillars = [
  {
    num: "01",
    title: "100% Mineral FPS 70",
    text: "Óxido de zinc y dióxido de titanio, non-nano. Amplio espectro UVA + UVB.",
  },
  {
    num: "02",
    title: "Cacay 100% Puro",
    text: "Prensado en frío, regenerador y no comedogénico. Vitaminas A, E y F.",
  },
  {
    num: "03",
    title: "Seguro para arrecifes",
    text: "Libre de oxibenzona y octinoxato. Biodegradable, hecho con el mar en mente.",
  },
  {
    num: "04",
    title: "Envíos a toda Colombia",
    text: "Asesoría personalizada por WhatsApp y envío a cualquier ciudad del país.",
  },
] as const

export const products = [
  {
    id: "aceite-cacay",
    num: "01",
    name: "Aceite de Cacay",
    eyebrow: "100% puro · prensado en frío",
    price: "$85.000",
    size: "25 ml",
    image: "/images/uay-real-aceite-caja.jpg",
    imageAlt:
      "Aceite de Cacay UAY en frasco ámbar con gotero, junto a su caja verde con folio dorado.",
    caption: "Aceite de Cacay · 25 ml",
    paragraph:
      "Regenerador celular, 100% natural y no comedogénico. Su retinol vegetal — vitamina A, tres veces más concentrada que en la rosa mosqueta — junto con las vitaminas E y F (omega 3 y 6) estimula colágeno y elastina, atenúa manchas, cicatrices, estrías y líneas de expresión, y aporta luminosidad sin sensación grasa. Equilibra el pH y el sebo: también para piel sensible o con acné.",
    specs: [
      ["Pureza", "100% puro, prensado en frío"],
      ["Activos", "Retinol natural (vitamina A), vitaminas E y F"],
      ["Acción", "Colágeno, elastina, manchas, cicatrices y líneas"],
      ["Piel", "No comedogénico · equilibra el pH y el sebo"],
      ["Formato", "25 ml"],
    ],
    message: messages.aceite,
    context: "Pedido · Aceite de Cacay 100% Puro",
  },
  {
    id: "protector-solar",
    num: "02",
    name: "Protector Solar Mineral",
    eyebrow: "FPS 70 · filtros 100% minerales",
    price: "$75.000",
    size: "50 ml",
    image: "/images/cream-swoosh.jpg",
    imageAlt:
      "Textura liviana del protector solar mineral UAY, de toque seco y acabado transparente.",
    caption: "Fig. 02 — Textura mineral",
    paragraph:
      "Protección de amplio espectro UVA + UVB, FPS 70. Filtros 100% minerales: óxido de zinc y dióxido de titanio non-nano. Textura liviana, toque seco y transparencia inmediata, sin rastro blanco ni acartonado. Enriquecido con vitamina E, rosa mosqueta y manteca de karité.",
    note: "Seguro para los arrecifes. Libre de oxibenzona y octinoxato. Biodegradable.",
    specs: [
      ["Filtros", "Óxido de zinc y dióxido de titanio (non-nano)"],
      ["Protección", "Amplio espectro UVA + UVB · FPS 70"],
      ["Textura", "Liviana, toque seco, transparencia inmediata"],
      ["Enriquecido", "Vitamina E, rosa mosqueta y manteca de karité"],
      ["Formato", "50 ml"],
    ],
    message: messages.solar,
    context: "Pedido · Protector Solar Mineral FPS 70",
  },
] as const

export const ritualSteps = [
  {
    num: "01",
    when: "Mañana",
    title: "Protección mineral",
    text: "El protector solar mineral FPS 70 cierra la mañana. Filtros non-nano, toque seco y un gesto suficiente para recibir el día — con respeto por tu piel y por el arrecife.",
  },
  {
    num: "02",
    when: "Noche",
    title: "Regeneración con cacay",
    text: "Unas gotas de aceite de cacay sobre el rostro limpio. El retinol natural trabaja en silencio: colágeno, luminosidad y equilibrio, sin sensación grasa.",
  },
] as const

export const faqs = [
  {
    question: "¿El aceite de cacay es 100% puro?",
    answer:
      "Sí. Es cacay 100% puro, prensado en frío, sin mezclas. Concentra retinol natural (vitamina A), vitaminas E y F (omega 3 y 6) y es no comedogénico.",
  },
  {
    question: "¿El protector es FPS 70 y seguro para los arrecifes?",
    answer:
      "Sí. Protege de amplio espectro UVA + UVB con FPS 70 y filtros 100% minerales: óxido de zinc y dióxido de titanio non-nano. Es reef safe: libre de oxibenzona y octinoxato, y biodegradable.",
  },
  {
    question: "¿Sirven para piel sensible o con acné?",
    answer:
      "El aceite de cacay equilibra el pH y el sebo, aporta luminosidad sin sensación grasa y es apto para piel sensible o con acné. El protector mineral está pensado para pieles sensibles o reactivas: textura liviana, sin rastro blanco ni acartonado.",
  },
  {
    question: "¿Hacen envíos a todo Colombia?",
    answer:
      "Sí, a todo el país. Cuando confirmas por WhatsApp te indicamos el costo y el tiempo según tu ciudad.",
  },
  {
    question: "¿Cómo puedo pagar?",
    answer:
      "Transferencia, Nequi, Daviplata y contra entrega en ciudades seleccionadas. Te compartimos las opciones al confirmar el pedido.",
  },
  {
    question: "¿Cómo se usan el aceite y el protector?",
    answer:
      "De noche, unas gotas de aceite de cacay sobre el rostro limpio, con movimientos suaves. De día, el protector solar mineral FPS 70 como último paso de la mañana. Si hay exposición al sol, se reaplicará cada 2 o 3 horas.",
  },
] as const

export const purchaseSteps = [
  {
    num: "01",
    title: "Escríbenos",
    text: "Elige una línea de WhatsApp y cuéntanos qué necesita tu piel, o pide directo el esencial que ya conoces.",
  },
  {
    num: "02",
    title: "Te acompañamos",
    text: "Orientamos sin prisa: aceite de noche, protector de día, o el ritual completo. El cuidado personal es un acto sagrado.",
  },
  {
    num: "03",
    title: "Confirmas el pago",
    text: "Transferencia, Nequi, Daviplata o contra entrega en ciudades seleccionadas.",
  },
  {
    num: "04",
    title: "Llega a tu puerta",
    text: "Enviamos a toda Colombia. Al recibirlo, el ritual cabe en dos gestos: mañana y noche.",
  },
] as const
