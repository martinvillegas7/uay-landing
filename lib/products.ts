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
    eyebrow: "100% puro · prensado en frío",
    size: "25 ml",
    price: ACEITE_CACAY_PRICE,
    stock: 10,
    lowStockThreshold: 5,
    caption: "Aceite de Cacay · 25 ml",
    imageAlt: "Aceite de Cacay UAY en frasco ámbar con gotero, junto a su caja verde con folio dorado.",
    paragraph:
      "Regenerador celular, 100% natural y no comedogénico. Su retinol vegetal — vitamina A, tres veces más concentrada que en la rosa mosqueta — junto con las vitaminas E y F (omega 3 y 6) estimula colágeno y elastina, atenúa manchas, cicatrices, estrías y líneas de expresión, y aporta luminosidad sin sensación grasa. Equilibra el pH y el sebo: también para piel sensible o con acné.",
    note: null,
    specs: specs([
      ["Pureza", "100% puro, prensado en frío"],
      ["Activos", "Retinol natural (vitamina A), vitaminas E y F"],
      ["Acción", "Colágeno, elastina, manchas, cicatrices y líneas"],
      ["Piel", "No comedogénico · equilibra el pH y el sebo"],
      ["Formato", "25 ml"],
    ]),
    whatsappMessage: messages.aceite,
    whatsappContext: "Pedido · Aceite de Cacay 100% Puro",
    image: "/images/uay-real-aceite-caja.jpg",
    images: ["/images/uay-real-aceite-caja.jpg"],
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
    eyebrow: "FPS 70 · filtros 100% minerales",
    size: "50 ml",
    price: PROTECTOR_SOLAR_PRICE,
    stock: 10,
    lowStockThreshold: 5,
    caption: "Fig. 02 — Textura mineral",
    imageAlt: "Textura liviana del protector solar mineral UAY, de toque seco y acabado transparente.",
    paragraph:
      "Protección de amplio espectro UVA + UVB, FPS 70. Filtros 100% minerales: óxido de zinc y dióxido de titanio non-nano. Textura liviana, toque seco y transparencia inmediata, sin rastro blanco ni acartonado. Enriquecido con vitamina E, rosa mosqueta y manteca de karité.",
    note: "Seguro para los arrecifes. Libre de oxibenzona y octinoxato. Biodegradable.",
    specs: specs([
      ["Filtros", "Óxido de zinc y dióxido de titanio (non-nano)"],
      ["Protección", "Amplio espectro UVA + UVB · FPS 70"],
      ["Textura", "Liviana, toque seco, transparencia inmediata"],
      ["Enriquecido", "Vitamina E, rosa mosqueta y manteca de karité"],
      ["Formato", "50 ml"],
    ]),
    whatsappMessage: messages.solar,
    whatsappContext: "Pedido · Protector Solar Mineral FPS 70",
    image: "/images/cream-swoosh.jpg",
    images: ["/images/cream-swoosh.jpg"],
    isAvailable: true,
    isFeatured: true,
    isVisible: true,
    sortOrder: 2,
  },
];
