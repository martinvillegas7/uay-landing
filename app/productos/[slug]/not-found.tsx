import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { getSiteContent } from "@/lib/store-data"

export default async function ProductNotFound() {
  const content = await getSiteContent()

  return (
    <>
      <Header
        announcementHighlight={content.general.announcementHighlight}
        announcementRest={content.general.announcementRest}
        orderMessage={content.general.orderMessage}
        phone={content.general.whatsappNumber}
      />
      <main className="bg-linen">
        <div className="mx-auto max-w-[1200px] px-5 pt-[9.5rem] pb-24 sm:px-8 lg:px-10">
          <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-gold">UAY</p>
          <h1 className="mt-4 font-serif text-5xl leading-[0.95] font-medium tracking-[-0.03em] text-ink">Página no encontrada</h1>
          <p className="mt-6">
            <Link href="/" className="text-sm text-forest underline-offset-4 hover:underline">
              Inicio
            </Link>
          </p>
        </div>
      </main>
      <Footer content={content} />
    </>
  )
}
