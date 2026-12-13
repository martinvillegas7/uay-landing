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

export const revalidate = 60

export default async function Home() {
  const [products, content] = await Promise.all([getProducts(), getSiteContent()])
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "UAY · Sabiduría Ancestral",
    description:
      "Cosmética consciente en Colombia. Aceite de Cacay 100% puro y Protector Solar Mineral FPS 70, seguro para los arrecifes.",
    sameAs: [content.general.instagramUrl, content.general.beaconsUrl],
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Header
        announcementHighlight={content.general.announcementHighlight}
        announcementRest={content.general.announcementRest}
        orderMessage={content.general.orderMessage}
        phone={content.general.whatsappNumber}
      />
      <main>
        <Hero hero={content.hero} phone={content.general.whatsappNumber} />
        <Pillars items={content.pillars.items} />
        <ProductsSection
          products={products}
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
