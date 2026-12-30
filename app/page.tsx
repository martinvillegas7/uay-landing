import type { Metadata } from "next"
import { Header } from "@/components/header"
import { Hero } from "@/components/hero"
import { Pillars } from "@/components/pillars"
import { ProductsSection } from "@/components/products-section"
import { RitualSection } from "@/components/ritual-section"
import { OriginSection } from "@/components/origin-section"
import { KitSection } from "@/components/kit-section"
import { PurchaseSection } from "@/components/purchase-section"
import { Footer } from "@/components/footer"
import { getProducts, getSiteContent } from "@/lib/store-data"
import { publicCatalogProducts } from "@/lib/product-pages"
import { SITE_DESCRIPTION, SITE_LOCALE, SITE_NAME, SITE_TITLE } from "@/lib/site"
import { buildStructuredData, serializeJsonLd } from "@/lib/structured-data"

export const revalidate = 60

export const metadata: Metadata = {
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "/",
    siteName: SITE_NAME,
    locale: SITE_LOCALE,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
}

export default async function Home() {
  const [products, content] = await Promise.all([getProducts(), getSiteContent()])
  const catalog = publicCatalogProducts(products)
  const jsonLd = buildStructuredData(catalog, content)

  return (
    <>
      <a href="#contenido" className="skip-link">
        Saltar al contenido
      </a>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
      <Header
        announcementHighlight={content.general.announcementHighlight}
        announcementRest={content.general.announcementRest}
        orderMessage={content.general.orderMessage}
        phone={content.general.whatsappNumber}
      />
      <main id="contenido" tabIndex={-1} className="outline-none">
        <Hero hero={content.hero} phone={content.general.whatsappNumber} />
        <Pillars items={content.pillars.items} />
        <ProductsSection
          products={catalog}
          phone={content.general.whatsappNumber}
          eyebrow={content.general.essentialsEyebrow}
          title={content.general.essentialsTitle}
          titleAccent={content.general.essentialsTitleAccent}
          intro={content.general.essentialsIntro}
          advice={content.general.essentialsAdvice}
          adviceMessage={content.general.adviceMessage}
        />
        <RitualSection ritual={content.ritual} />
        <OriginSection origin={content.origin} phone={content.general.whatsappNumber} />
        <KitSection kit={content.kit} phone={content.general.whatsappNumber} />
        <PurchaseSection howToBuy={content.how_to_buy} faq={content.faq} phone={content.general.whatsappNumber} />
      </main>
      <Footer content={content} />
    </>
  )
}
