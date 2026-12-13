import {
  BEACONS_URL,
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  WHATSAPP_DISPLAY,
  WHATSAPP_PHONE,
  messages,
} from "@/lib/catalog";
import type { SiteContent } from "@/lib/types";

/**
 * Copys por defecto de UAY – Sabiduría Ancestral.
 * Una sola línea de WhatsApp. El protector se nombra siempre FPS 70.
 * El Kit no tiene inventario propio: es contenido editorial.
 */
export const DEFAULT_SITE_CONTENT: SiteContent = {
  general: {
    announcementHighlight: "Envíos a toda Colombia",
    announcementRest: "Asesoría personalizada por WhatsApp",
    whatsappNumber: WHATSAPP_PHONE,
    whatsappDisplay: WHATSAPP_DISPLAY,
    instagramHandle: INSTAGRAM_HANDLE.replace(/^@/, ""),
    instagramUrl: INSTAGRAM_URL,
    beaconsUrl: BEACONS_URL,
    orderMessage: messages.order,
    adviceMessage: messages.advice,
    essentialsEyebrow: "Los esenciales",
    essentialsTitle: "Dos esenciales.",
    essentialsTitleAccent: "Un ritual.",
    essentialsIntro: "Un protector para el día. Un aceite para la noche. Nada más. Menos pasos. Más intención.",
    essentialsAdvice: "Si todavía no eliges, te leemos con calma.",
  },
  hero: {
    eyebrow: "Cosmética consciente · Colombia",
    titleLine1: "Vuelve",
    titleBefore: "a la",
    titleAccent: "raíz.",
    subtitle:
      "Protector solar mineral y aceite de cacay prensado en frío. Menos pasos, más intención: un ritual simple para una piel que sólo necesita respeto.",
    primaryCta: "Ver los esenciales",
    primaryHref: "#productos",
    secondaryCta: "Asesoría por WhatsApp",
    secondaryMessage: messages.advice,
    item1Label: "Nº 01",
    item1Name: "Aceite de Cacay",
    item2Label: "Nº 02",
    item2Name: "Protector Solar Mineral",
    image: "/images/uay-real-aceite-caja.jpg",
    imageAlt: "Aceite de Cacay UAY en frasco ámbar con gotero y su caja verde de folio dorado.",
    insetImage: "/images/uay-real-flatlay.jpg",
    insetImageAlt: "Kit UAY: protector solar mineral y aceite de cacay sobre la bolsa de algodón.",
    caption: "Fig. 01 — Oro líquido",
  },
  pillars: {
    items: [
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
    ],
  },
  ritual: {
    eyebrow: "Día y noche",
    title: "El cuidado personal",
    titleMiddle: "es un acto",
    titleAccent: "sagrado.",
    steps: [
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
    ],
    image: "/images/hands-oil-drop.jpg",
    imageAlt: "Manos recibiendo una gota de aceite dorado, el gesto nocturno del ritual UAY.",
    closing: "Menos pasos. Más intención.",
    caption: "Fig. 03 — El ritual",
  },
  origin: {
    eyebrow: "Origen y ciencia botánica",
    title: "Cacay,",
    titleAccent: "oro líquido.",
    paragraphs: [
      "El cacay se prensa en frío para conservar su retinol natural. Esa vitamina A — tres veces más presente que en la rosa mosqueta — acompaña a las vitaminas E y F, omega 3 y 6, en un aceite 100% puro.",
      "No comedogénico, estimula colágeno y elastina, atenúa manchas, cicatrices, estrías y líneas de expresión, y devuelve luminosidad sin dejar la piel grasa. Equilibra el pH y el sebo. Tu piel no necesita filtros, necesita respeto.",
    ],
    image: "/images/leaf-macro-green.jpg",
    imageAlt: "Macro de una hoja verde, la materia viva detrás de la cosmética consciente UAY.",
    caption: "Fig. 04 — Botánica",
    reefEyebrow: "03 · Océano",
    reefTitle: "Una declaración de amor a tu piel y al",
    reefTitleAccent: "océano.",
    reefText:
      "Nació del amor por el mar y la preocupación por los arrecifes de coral, guardianes vivos que sostienen nuestro planeta. Una declaración de amor a tu piel y al océano.",
    reefImage: "/images/reef-aerial-wide.jpg",
    reefImageAlt: "Vista aérea de un arrecife de coral en aguas turquesa, el origen del protector solar mineral UAY.",
    reefCta: "Pedir el protector",
    reefMessage: messages.solar,
  },
  kit: {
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
    whatsappMessage: messages.kit,
    image: "/images/uay-real-flatlay.jpg",
    imageAlt: "Flat lay del Kit UAY: protector solar mineral, aceite de cacay y caja sobre la bolsa de algodón.",
  },
  how_to_buy: {
    eyebrow: "Cómo comprar",
    title: "¿Qué necesita",
    titleMiddle: "tu piel",
    titleAccent: "hoy?",
    steps: [
      {
        num: "01",
        title: "Escríbenos",
        text: "Escríbenos por WhatsApp y cuéntanos qué necesita tu piel, o pide directo el esencial que ya conoces.",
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
    ],
    paymentNote:
      "Pagos por transferencia, Nequi, Daviplata y contra entrega en ciudades seleccionadas. Envíos a toda Colombia.",
    cta: "Escribir por WhatsApp",
    ctaMessage: messages.advice,
  },
  faq: {
    eyebrow: "FAQ",
    title: "Preguntas frecuentes",
    items: [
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
        answer: "Sí, a todo el país. Cuando confirmas por WhatsApp te indicamos el costo y el tiempo según tu ciudad.",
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
    ],
  },
  footer: {
    tagline: "El cuidado personal es un acto",
    taglineAccent: "sagrado.",
    description:
      "Cosmética consciente. Aceite de cacay y protector solar mineral FPS 70, formulados con respeto por la piel y por el océano.",
    mapLabel: "Mapa",
    writeLabel: "Escribir",
    instagramLabel: "Instagram",
    beaconsLabel: "Beacons",
    legal: "Cosmética consciente · Colombia",
  },
};
