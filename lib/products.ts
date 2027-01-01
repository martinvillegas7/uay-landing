import type { SpecPair, StoreProduct } from "@/lib/types";
import { messages } from "@/lib/catalog";
import { ACEITE_CACAY_PRICE, PROTECTOR_SOLAR_PRICE } from "@/lib/pricing";

export type { Product, StoreProduct } from "@/lib/types";

export const WHATSAPP_NUMBER = "573113218772";

export function getWhatsAppLink(message: string, number: string = WHATSAPP_NUMBER): string {
  const clean = (number || WHATSAPP_NUMBER).replace(/\D/g, "") || WHATSAPP_NUMBER;
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
}

type Seed = Omit<StoreProduct, "createdAt" | "updatedAt">;

function specs(pairs: Array<[string, string]>): SpecPair[] {
  return pairs.map(([label, value]) => ({ label, value }));
}

/**
 * Catálogo por defecto de UAY. Se siembra solo si la tabla `products` está vacía
 * y sirve de respaldo si la base de datos no está disponible. Las fotos viven
 * en /public (no consumen cuota de Vercel Blob).
 * Solo los dos esenciales activos. El protector se nombra siempre FPS 70.
 */
export const DEFAULT_PRODUCTS: Seed[] = [
  {
    id: "aceite-cacay",
    slug: "aceite-cacay",
    name: "Aceite de Cacay 100% Puro",
    shortName: "Aceite de Cacay",
    num: "01",
    eyebrow: "Noche · 100% puro",
    size: "25 ml",
    price: ACEITE_CACAY_PRICE,
    stock: 10,
    lowStockThreshold: 5,
    caption: "Aceite de Cacay · 25 ml",
    imageAlt: "Frasco y caja del Aceite de Cacay UAY sobre una tabla de madera",
    paragraph:
      "Unas gotas doradas, prensadas en frío, para cerrar el día. El aceite de cacay nutre, suaviza y aporta luminosidad, con una textura que se absorbe sin sensación pesada. Un cuidado reconfortante, también para piel sensible.",
    note: "Frasco ámbar con gotero de 25 ml.",
    specs: specs([
      ["Pureza", "100% puro, prensado en frío"],
      ["Origen", "Aceite de la semilla de cacay"],
      ["En la piel", "Nutre, suaviza y aporta luminosidad"],
      ["Textura", "Ligera, sin sensación pesada"],
      ["Formato", "25 ml"],
    ]),
    whatsappMessage: messages.aceite,
    whatsappContext: "Pedido · Aceite de Cacay 100% Puro",
    image: "/images/uay-aceite-cacay-madera.jpg",
    images: ["/images/uay-aceite-cacay-madera.jpg", "/images/uay-aceite-cacay-madera-horizontal.jpg"],
    isAvailable: true,
    isFeatured: true,
    isVisible: true,
    sortOrder: 1,
  },
  {
    id: "protector-solar",
    slug: "protector-solar",
    name: "Protector Solar Mineral FPS 70",
    shortName: "Protector Solar Mineral",
    num: "02",
    eyebrow: "Día · facial y corporal",
    size: "50 ml",
    price: PROTECTOR_SOLAR_PRICE,
    stock: 10,
    lowStockThreshold: 5,
    caption: "Protector Solar Mineral · 50 ml",
    imageAlt: "Aceite de Cacay y Protector Solar Mineral UAY sobre una superficie de piedra natural",
    paragraph:
      "Antes de salir, extiende una capa generosa y sigue con tu día. Protección mineral FPS 70 de amplio espectro UVA y UVB, con óxido de zinc y dióxido de titanio non-nano. Textura ligera de toque seco, con vitamina E, rosa mosqueta y manteca de karité.",
    note: "Libre de oxibenzona y octinoxato.",
    specs: specs([
      ["Filtros", "Óxido de zinc y dióxido de titanio (non-nano)"],
      ["Protección", "Amplio espectro UVA + UVB · FPS 70"],
      ["Textura", "Ligera, toque seco"],
      ["Enriquecido", "Vitamina E, rosa mosqueta y manteca de karité"],
      ["Formato", "50 ml"],
    ]),
    whatsappMessage: messages.solar,
    whatsappContext: "Pedido · Protector Solar Mineral FPS 70",
    image: "/images/uay-hero-productos-piedra.jpg",
    images: ["/images/uay-hero-productos-piedra.jpg", "/images/uay-protector-solar-caja.jpg"],
    isAvailable: true,
    isFeatured: true,
    isVisible: true,
    sortOrder: 2,
  },
];
