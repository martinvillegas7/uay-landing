import { Header } from "@/components/header"
import { Hero } from "@/components/hero"
import { Pillars } from "@/components/pillars"
import { ProductsSection } from "@/components/products-section"
import { RitualSection } from "@/components/ritual-section"
import { OriginSection } from "@/components/origin-section"
import { KitSection } from "@/components/kit-section"
import { PurchaseSection } from "@/components/purchase-section"
import { Footer } from "@/components/footer"
import { WhatsAppModal } from "@/components/whatsapp-modal"

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "UAY · Sabiduría Ancestral",
  description:
    "Cosmética consciente en Colombia. Aceite de Cacay 100% puro y Protector Solar Mineral FPS 70, seguro para los arrecifes.",
  sameAs: [
    "https://www.instagram.com/uay_sabiduria_ancestral/",
    "https://beacons.ai/uay_sabiduria_ancestral",
  ],
}

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Header />
      <main>
        <Hero />
        <Pillars />
        <ProductsSection />
        <RitualSection />
        <OriginSection />
        <KitSection />
        <PurchaseSection />
      </main>
      <Footer />
      <WhatsAppModal />
    </>
  )
}
