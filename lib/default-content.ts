import {
  BEACONS_URL,
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  WHATSAPP_DISPLAY,
  WHATSAPP_PHONE,
  messages,
} from "@/lib/catalog";
import {
  ACEITE_CACAY_PRICE,
  KIT_UAY_PRICE,
  PROTECTOR_SOLAR_PRICE,
  SHIPPING_ARRIVAL_TEXT,
  SHIPPING_FAQ_ANSWER,
  SHIPPING_PAYMENT_NOTE,
  SHIPPING_PILLAR_TEXT,
} from "@/lib/pricing";
import type { SiteContent } from "@/lib/types";

/**
 * Copys por defecto de UAY – Sabiduría Ancestral.
 * Una sola línea de WhatsApp. El protector se nombra siempre FPS 70.
 * El Kit no tiene inventario propio: es contenido editorial.
 */
export const DEFAULT_SITE_CONTENT: SiteContent = {
  general: {
    announcementHighlight: "Envíos a toda Colombia",
    announcementRest: "Te atendemos directamente por WhatsApp",
    whatsappNumber: WHATSAPP_PHONE,
    whatsappDisplay: WHATSAPP_DISPLAY,
    instagramHandle: INSTAGRAM_HANDLE.replace(/^@/, ""),
    instagramUrl: INSTAGRAM_URL,
    beaconsUrl: BEACONS_URL,
    orderMessage: messages.order,
    adviceMessage: messages.advice,
    essentialsEyebrow: "Nuestros productos",
    essentialsTitle: "El día y la noche,",
    essentialsTitleAccent: "juntos.",
    essentialsIntro:
      "Puedes empezar por el que más necesites, o llevar los dos y acompañar tu piel durante el día y la noche.",
    essentialsAdvice: "¿No sabes por cuál empezar? Cuéntanos cómo es tu piel y te ayudamos a elegir.",
  },
  hero: {
    eyebrow: "UAY · Sabiduría Ancestral",
    titleLine1: "Vuelve",
    titleBefore: "a la",
    titleAccent: "raíz.",
    subtitle: "Para el sol del día. Para la calma de la noche.",
    primaryCta: "Conoce los productos",
    primaryHref: "#productos",
    secondaryCta: "Hablemos por WhatsApp",
    secondaryMessage: messages.advice,
    item1Label: "Nº 01",
    item1Name: "Aceite de Cacay",
    item2Label: "Nº 02",
    item2Name: "Protector Solar Mineral",
    image: "/images/uay-hero-productos-piedra.jpg",
    imageAlt: "Aceite de Cacay y Protector Solar Mineral UAY sobre una superficie de piedra natural",
    insetImage: "/images/uay-ritual-gota-aceite.jpg",
    insetImageAlt: "Gotero con Aceite de Cacay UAY sobre la palma de una mano",
    caption: "Aceite de Cacay y Protector Solar Mineral UAY",
  },
  pillars: {
    items: [
      {
        num: "01",
        title: "Protección mineral",
        text: "FPS 70 de amplio espectro UVA y UVB, con óxido de zinc y dióxido de titanio non-nano.",
      },
      {
        num: "02",
        title: "Cacay sin mezclas",
        text: "Aceite 100% puro, prensado en frío. Nutre, suaviza y aporta luminosidad.",
      },
      {
        num: "03",
        title: "Pensando en el mar",
        text: "Protector sin oxibenzona ni octinoxato, para los días de sol.",
      },
      {
        num: "04",
        title: "De nuestra casa a la tuya",
        text: SHIPPING_PILLAR_TEXT,
      },
    ],
  },
  ritual: {
    eyebrow: "Ritual UAY",
    title: "Un momento",
    titleMiddle: "para volver",
    titleAccent: "a ti.",
    steps: [
      {
        num: "01",
        when: "Mañana",
        title: "Sal con la piel protegida.",
        text: "Como último paso de tu rutina, aplica el Protector Solar Mineral FPS 70 en el rostro y en las zonas expuestas. Si sigues al sol, reaplica cada 2 o 3 horas.",
      },
      {
        num: "02",
        when: "Noche",
        title: "Vuelve a ti.",
        text: "Con el rostro limpio, pon unas gotas de Aceite de Cacay en las manos y distribúyelas con movimientos suaves. Tómate ese momento solo para ti.",
      },
    ],
    image: "/images/uay-ritual-gota-aceite-horizontal.jpg",
    imageAlt: "Gotero con aceite dorado de cacay sobre la palma de una mano",
    gallery: [
      {
        src: "/images/uay-ritual-gota-aceite.jpg",
        alt: "Gotero con Aceite de Cacay UAY sobre la palma de una mano",
      },
      {
        src: "/images/uay-ritual-aplicacion-rostro.jpg",
        alt: "Mujer de perfil aplicándose cuidado facial en la mejilla",
      },
      {
        src: "/images/uay-piel-natural-perfil.jpg",
        alt: "Perfil de una mujer con la textura natural de su piel",
      },
    ],
    closing: "Tu piel lo pide. Tú decides.",
    caption: "El ritual",
  },
  origin: {
    eyebrow: "De la semilla a tu piel.",
    title: "Cacay:",
    titleAccent: "todo empieza en una semilla.",
    paragraphs: [
      "De las semillas del árbol de cacay, de origen amazónico, se extrae un aceite dorado. En UAY lo ofrecemos 100% puro y prensado en frío, sin mezclarlo con otros aceites.",
      "Aporta vitamina E y ácidos grasos que nutren, ayudan a conservar la suavidad y dejan la piel luminosa al tacto.",
    ],
    image: "/images/uay-naturaleza-jardin-horizontal.jpg",
    imageAlt: "Jardín de vegetación verde visto desde una terraza",
    caption: "Naturaleza",
    reefEyebrow: "Días de sol",
    reefTitle: "Días de mar,",
    reefTitleAccent: "días de sol.",
    reefText:
      "El Protector Solar Mineral UAY usa filtros minerales —óxido de zinc y dióxido de titanio non-nano— y está libre de oxibenzona y octinoxato. FPS 70 de amplio espectro UVA y UVB, para disfrutar el día en la ciudad o frente al agua.",
    reefImage: "/images/uay-naturaleza-terraza-horizontal.jpg",
    reefImageAlt: "Mujer sentada en una terraza con un jardín verde al fondo",
    reefCta: "Quiero el protector",
    reefMessage: messages.solar,
  },
  kit: {
    eyebrow: "Kit UAY",
    title: "Una semilla. Dos rituales.",
    subtitle: "Para ti o para regalar.",
    description:
      "Lleva el Protector Solar Mineral FPS 70 de 50 ml y el Aceite de Cacay 100% Puro de 25 ml. Protección para empezar el día y unas gotas de aceite para despedirlo.",
    includes: [
      { name: "Protector Solar Mineral", when: "Día · FPS 70 · 50 ml", price: PROTECTOR_SOLAR_PRICE },
      { name: "Aceite de Cacay", when: "Noche · 100% puro · 25 ml", price: ACEITE_CACAY_PRICE },
    ],
    priceLabel: "Los dos esenciales",
    price: KIT_UAY_PRICE,
    cta: "Pedir el Kit UAY",
    whatsappMessage: messages.kit,
    image: "/images/uay-kit-caja-abierta.jpg",
    imageAlt: "Kit UAY en una caja abierta con Aceite de Cacay y Protector Solar Mineral",
  },
  how_to_buy: {
    eyebrow: "Cómo comprar",
    title: "Tu pedido empieza",
    titleMiddle: "con una",
    titleAccent: "conversación.",
    steps: [
      {
        num: "01",
        title: "Escríbenos",
        text: "Dinos si quieres el aceite, el protector o el Kit UAY.",
      },
      {
        num: "02",
        title: "Resolvemos tus dudas",
        text: "Te contamos cómo usar cada producto y te ayudamos a escoger.",
      },
      {
        num: "03",
        title: "Confirmas el pago",
        text: "Puedes pagar por transferencia, Nequi, Daviplata o contra entrega en ciudades seleccionadas.",
      },
      {
        num: "04",
        title: "Recíbelo en casa",
        text: SHIPPING_ARRIVAL_TEXT,
      },
    ],
    paymentNote: SHIPPING_PAYMENT_NOTE,
    cta: "Escribirle a UAY",
    ctaMessage: messages.advice,
  },
  faq: {
    eyebrow: "Preguntas frecuentes",
    title: "Lo que más nos preguntan",
    items: [
      {
        question: "¿El aceite de cacay tiene otros ingredientes?",
        answer:
          "No. Es aceite de cacay 100% puro, prensado en frío. Viene en un frasco ámbar con gotero de 25 ml. Nutre, suaviza y aporta luminosidad.",
      },
      {
        question: "¿Qué diferencia tiene el protector mineral?",
        answer:
          "Usa óxido de zinc y dióxido de titanio non-nano como filtros. Ofrece FPS 70 de amplio espectro UVA y UVB, y no contiene oxibenzona ni octinoxato.",
      },
      {
        question: "¿El protector sirve para el cuerpo?",
        answer: "Sí. Según su etiqueta, es facial y corporal.",
      },
      {
        question: "¿Puedo usarlos si mi piel es sensible?",
        answer:
          "El aceite de cacay es un cuidado reconfortante y el protector mineral está pensado también para pieles sensibles. Si tienes alguna duda, escríbenos antes de hacer tu pedido. Si es la primera vez que usas un producto, prueba primero en una zona pequeña.",
      },
      {
        question: "¿Cómo combino los dos productos?",
        answer:
          "En la mañana, aplica el protector como último paso. En la noche, usa unas gotas de aceite sobre el rostro limpio.",
      },
      {
        question: "¿Qué incluye el Kit UAY?",
        answer: "Un Aceite de Cacay 100% Puro de 25 ml y un Protector Solar Mineral FPS 70 de 50 ml, por $160.000 COP.",
      },
      {
        question: "¿Hacen envíos a toda Colombia?",
        answer: SHIPPING_FAQ_ANSWER,
      },
      {
        question: "¿Cómo puedo pagar?",
        answer:
          "Por transferencia, Nequi, Daviplata o contra entrega en ciudades seleccionadas. Te compartimos las opciones al confirmar el pedido.",
      },
    ],
  },
  footer: {
    tagline: "Vuelve a ti,",
    taglineAccent: "todos los días.",
    description:
      "UAY – Sabiduría Ancestral. Cuidado de la piel con aceite de cacay y protección solar mineral, desde Colombia.",
    mapLabel: "Explora",
    writeLabel: "Escribir",
    instagramLabel: "Instagram",
    beaconsLabel: "Beacons",
    legal: "Cosmética consciente · Colombia",
  },
};
