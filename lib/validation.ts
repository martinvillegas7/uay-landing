import { z } from "zod";
import type { SiteContentKey } from "@/lib/types";

const trimmed = (max: number) => z.string().trim().max(max);
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullish()
    .transform((v) => (v ? v : null));

const imageUrl = z
  .string()
  .trim()
  .max(1000)
  .refine((v) => v.startsWith("/") || /^https:\/\//i.test(v), "URL de imagen inválida");

const mediaPath = z
  .string()
  .trim()
  .max(1000)
  .refine((v) => v === "" || v.startsWith("/") || /^https:\/\//i.test(v), "Usa una ruta local (/images/...) o una URL https");

const httpUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => {
    try {
      const u = new URL(v);
      return u.protocol === "https:" || u.protocol === "http:";
    } catch {
      return false;
    }
  }, "URL inválida");

export const productInputSchema = z.object({
  name: trimmed(200).min(2, "El nombre es obligatorio"),
  shortName: trimmed(120).min(2, "El nombre en la tienda es obligatorio"),
  slug: z
    .string()
    .trim()
    .max(80)
    .regex(/^[a-z0-9-]*$/, "El slug solo puede tener minúsculas, números y guiones")
    .optional(),
  num: trimmed(12).default(""),
  eyebrow: trimmed(180).default(""),
  size: trimmed(40).default(""),
  caption: trimmed(180).default(""),
  imageAlt: trimmed(300).default(""),
  paragraph: optionalText(5000),
  note: optionalText(800),
  specs: z
    .array(
      z.object({
        label: trimmed(80),
        value: trimmed(300),
      })
    )
    .max(20)
    .default([])
    .transform((rows) => rows.filter((row) => row.label && row.value)),
  whatsappMessage: trimmed(600).default(""),
  whatsappContext: trimmed(160).default(""),
  price: z.coerce.number().int("El precio debe ser un entero en COP").min(0).max(100_000_000),
  stock: z.coerce.number().int().min(0).max(1_000_000),
  lowStockThreshold: z.coerce.number().int().min(0).max(100_000).default(5),
  images: z.array(imageUrl).max(12).default([]),
  isAvailable: z.boolean().default(true),
  isFeatured: z.boolean().default(true),
  isVisible: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(-10000).max(10000).default(0),
});

export type ProductInput = z.infer<typeof productInputSchema>;

const str = (max: number) => z.string().trim().max(max);
const money = z.coerce.number().int("Usa un entero en COP").min(0).max(100_000_000);

export const contentSchemas = {
  general: z.object({
    announcementHighlight: str(120),
    announcementRest: str(200),
    whatsappNumber: z
      .string()
      .trim()
      .regex(/^\d{8,15}$/, "WhatsApp: solo dígitos con indicativo, ej. 573113218772"),
    whatsappDisplay: str(40),
    instagramHandle: z.string().trim().max(60).transform((s) => s.replace(/^@/, "")),
    instagramUrl: httpUrl,
    beaconsUrl: httpUrl,
    orderMessage: str(500),
    adviceMessage: str(500),
    essentialsEyebrow: str(80),
    essentialsTitle: str(120),
    essentialsTitleAccent: str(120),
    essentialsIntro: str(600),
    essentialsAdvice: str(300),
  }),
  hero: z.object({
    eyebrow: str(160),
    titleLine1: str(80),
    titleBefore: str(80),
    titleAccent: str(80),
    subtitle: str(800),
    primaryCta: str(80),
    primaryHref: str(80),
    secondaryCta: str(80),
    secondaryMessage: str(500),
    item1Label: str(40),
    item1Name: str(80),
    item2Label: str(40),
    item2Name: str(80),
    image: mediaPath,
    imageAlt: str(300),
    insetImage: mediaPath,
    insetImageAlt: str(300),
    caption: str(120),
  }),
  pillars: z.object({
    items: z.array(z.object({ num: str(12), title: str(120), text: str(400) })).max(8),
  }),
  ritual: z.object({
    eyebrow: str(80),
    title: str(160),
    titleMiddle: str(80),
    titleAccent: str(80),
    steps: z.array(z.object({ num: str(12), when: str(40), title: str(120), text: str(800) })).max(4),
    image: mediaPath,
    imageAlt: str(300),
    closing: str(160),
    caption: str(120),
  }),
  origin: z.object({
    eyebrow: str(120),
    title: str(120),
    titleAccent: str(80),
    paragraphs: z.array(str(1200)).max(6),
    image: mediaPath,
    imageAlt: str(300),
    caption: str(120),
    reefEyebrow: str(80),
    reefTitle: str(200),
    reefTitleAccent: str(80),
    reefText: str(800),
    reefImage: mediaPath,
    reefImageAlt: str(300),
    reefCta: str(80),
    reefMessage: str(500),
  }),
  kit: z.object({
    eyebrow: str(80),
    title: str(160),
    subtitle: str(160),
    description: str(800),
    includes: z.array(z.object({ name: str(120), when: str(120), price: money })).max(6),
    priceLabel: str(80),
    price: money,
    cta: str(80),
    whatsappMessage: str(600),
    image: mediaPath,
    imageAlt: str(300),
  }),
  how_to_buy: z.object({
    eyebrow: str(80),
    title: str(160),
    titleMiddle: str(80),
    titleAccent: str(80),
    steps: z.array(z.object({ num: str(12), title: str(120), text: str(400) })).max(8),
    paymentNote: str(400),
    cta: str(80),
    ctaMessage: str(500),
  }),
  faq: z.object({
    eyebrow: str(80),
    title: str(160),
    items: z
      .array(z.object({ question: str(300).min(1, "Pregunta obligatoria"), answer: str(2000).min(1, "Respuesta obligatoria") }))
      .max(40),
  }),
  footer: z.object({
    tagline: str(200),
    taglineAccent: str(80),
    description: str(500),
    mapLabel: str(40),
    writeLabel: str(40),
    instagramLabel: str(40),
    beaconsLabel: str(40),
    legal: str(120),
  }),
} as const satisfies Record<SiteContentKey, z.ZodTypeAny>;

export function firstZodError(err: z.ZodError): string {
  const issue = err.issues[0];
  if (!issue) return "Datos inválidos";
  const path = issue.path.join(".");
  return path ? `${issue.message} (${path})` : issue.message;
}
