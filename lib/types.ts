export interface SpecPair {
  label: string;
  value: string;
}

export interface StoreProduct {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  num: string;
  eyebrow: string;
  size: string;
  caption: string;
  imageAlt: string;
  paragraph: string | null;
  note: string | null;
  specs: SpecPair[];
  whatsappMessage: string;
  whatsappContext: string;
  price: number;
  stock: number;
  lowStockThreshold: number;
  image: string;
  images: string[];
  isAvailable: boolean;
  isFeatured: boolean;
  isVisible: boolean;
  sortOrder: number;
  createdAt?: string | Date | null;
  updatedAt?: string | Date | null;
}

export type Product = StoreProduct;

export interface GeneralContent {
  announcementHighlight: string;
  announcementRest: string;
  whatsappNumber: string;
  whatsappDisplay: string;
  instagramHandle: string;
  instagramUrl: string;
  beaconsUrl: string;
  orderMessage: string;
  adviceMessage: string;
  essentialsEyebrow: string;
  essentialsTitle: string;
  essentialsTitleAccent: string;
  essentialsIntro: string;
  essentialsAdvice: string;
}

export interface HeroContent {
  eyebrow: string;
  titleLine1: string;
  titleBefore: string;
  titleAccent: string;
  subtitle: string;
  primaryCta: string;
  primaryHref: string;
  secondaryCta: string;
  secondaryMessage: string;
  item1Label: string;
  item1Name: string;
  item2Label: string;
  item2Name: string;
  image: string;
  imageAlt: string;
  insetImage: string;
  insetImageAlt: string;
  caption: string;
}

export interface PillarItem {
  num: string;
  title: string;
  text: string;
}

export interface PillarsContent {
  items: PillarItem[];
}

export interface RitualStep {
  num: string;
  when: string;
  title: string;
  text: string;
}

export interface RitualGalleryImage {
  src: string;
  alt: string;
}

export interface RitualContent {
  eyebrow: string;
  title: string;
  titleMiddle: string;
  titleAccent: string;
  steps: RitualStep[];
  image: string;
  imageAlt: string;
  gallery: RitualGalleryImage[];
  closing: string;
  caption: string;
}

export interface OriginContent {
  eyebrow: string;
  title: string;
  titleAccent: string;
  paragraphs: string[];
  image: string;
  imageAlt: string;
  caption: string;
  reefEyebrow: string;
  reefTitle: string;
  reefTitleAccent: string;
  reefText: string;
  reefImage: string;
  reefImageAlt: string;
  reefCta: string;
  reefMessage: string;
}

export interface KitInclude {
  name: string;
  when: string;
  price: number;
}

export interface KitContent {
  eyebrow: string;
  title: string;
  subtitle: string;
  description: string;
  includes: KitInclude[];
  priceLabel: string;
  price: number;
  cta: string;
  whatsappMessage: string;
  image: string;
  imageAlt: string;
}

export interface PurchaseStep {
  num: string;
  title: string;
  text: string;
}

export interface HowToBuyContent {
  eyebrow: string;
  title: string;
  titleMiddle: string;
  titleAccent: string;
  steps: PurchaseStep[];
  paymentNote: string;
  cta: string;
  ctaMessage: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface FaqContent {
  eyebrow: string;
  title: string;
  items: FaqItem[];
}

export interface FooterContent {
  tagline: string;
  taglineAccent: string;
  description: string;
  mapLabel: string;
  writeLabel: string;
  instagramLabel: string;
  beaconsLabel: string;
  legal: string;
}

export interface SiteContent {
  general: GeneralContent;
  hero: HeroContent;
  pillars: PillarsContent;
  ritual: RitualContent;
  origin: OriginContent;
  kit: KitContent;
  how_to_buy: HowToBuyContent;
  faq: FaqContent;
  footer: FooterContent;
}

export type SiteContentKey = keyof SiteContent;

export const SITE_CONTENT_KEYS: SiteContentKey[] = [
  "general",
  "hero",
  "pillars",
  "ritual",
  "origin",
  "kit",
  "how_to_buy",
  "faq",
  "footer",
];
