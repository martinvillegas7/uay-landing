import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { KitSheet, ProductSheet } from "@/components/product-sheet"
import { getProducts, getSiteContent } from "@/lib/store-data"
import {
  KIT_NAME,
  KIT_PATH,
  KIT_SLUG,
  buildKitPageJsonLd,
  buildProductPageJsonLd,
  findPublicProduct,
  kitImageAlt,
  kitMetaDescription,
  productImageAlt,
  productMetaDescription,
  productPageTitle,
  productPath,
  publicCatalogProducts,
} from "@/lib/product-pages"
import { absoluteUrl, SITE_LOCALE, SITE_NAME } from "@/lib/site"
import { serializeJsonLd } from "@/lib/structured-data"

export const revalidate = 60
export const dynamicParams = true

type PageProps = {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  const products = publicCatalogProducts(await getProducts())
  return [...products.map((product) => ({ slug: product.slug })), { slug: KIT_SLUG }]
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const [products, content] = await Promise.all([getProducts(), getSiteContent()])

  if (slug === KIT_SLUG) {
    const title = productPageTitle(KIT_NAME)
    const description = kitMetaDescription(content.kit)
    const image = absoluteUrl(content.kit.image)
    return {
      title,
      description,
      alternates: { canonical: KIT_PATH },
      openGraph: {
        title,
        description,
        url: KIT_PATH,
        siteName: SITE_NAME,
        locale: SITE_LOCALE,
        type: "website",
        images: [{ url: image, alt: kitImageAlt(content.kit) }],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: [image],
      },
    }
  }

  const product = findPublicProduct(products, slug)
  if (!product) {
    return {
      title: "Página no encontrada",
      robots: { index: false, follow: false },
    }
  }

  const title = productPageTitle(product.name, product.size)
  const description = productMetaDescription(product)
  const path = productPath(product.slug)
  const image = absoluteUrl(product.image)

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: SITE_NAME,
      locale: SITE_LOCALE,
      type: "website",
      images: [{ url: image, alt: productImageAlt(product) }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  }
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params
  const [products, content] = await Promise.all([getProducts(), getSiteContent()])
  const isKit = slug === KIT_SLUG
  const product = isKit ? null : findPublicProduct(products, slug)

  if (!isKit && !product) notFound()

  const jsonLd = isKit && !product ? buildKitPageJsonLd(content.kit) : product ? buildProductPageJsonLd(product) : null
  if (!jsonLd) notFound()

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
        {product ? (
          <ProductSheet product={product} phone={content.general.whatsappNumber} />
        ) : (
          <KitSheet kit={content.kit} phone={content.general.whatsappNumber} />
        )}
      </main>
      <Footer content={content} />
    </>
  )
}
