export const WHATSAPP_PHONE = "573113218772"
export const WHATSAPP_DISPLAY = "+57 311 321 8772"

export const INSTAGRAM_URL = "https://www.instagram.com/uay_sabiduria_ancestral/"
export const INSTAGRAM_HANDLE = "@uay_sabiduria_ancestral"
export const BEACONS_URL = "https://beacons.ai/uay_sabiduria_ancestral"

export function whatsAppHref(message: string, phone: string = WHATSAPP_PHONE) {
  const digits = (phone || WHATSAPP_PHONE).replace(/\D/g, "") || WHATSAPP_PHONE
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}

export const messages = {
  order: "Hola UAY, quiero hacer un pedido.",
  advice: "Hola UAY, quiero asesoría personalizada para mi piel.",
  aceite: "Hola UAY, quiero pedir el Aceite de Cacay 100% Puro (25 ml · $95.000 COP).",
  solar: "Hola UAY, quiero pedir el Protector Solar Mineral FPS 70 (50 ml · $85.000 COP).",
  kit: "Hola UAY, quiero el Kit UAY · El Ritual Completo: Protector Solar Mineral de día y Aceite de Cacay de noche.",
} as const

export const navLinks = [
  { name: "Productos", href: "/#productos" },
  { name: "El Ritual", href: "/#ritual" },
  { name: "Ingredientes", href: "/#ingredientes" },
  { name: "Kit UAY", href: "/#kit" },
  { name: "FAQ", href: "/#faq" },
] as const
