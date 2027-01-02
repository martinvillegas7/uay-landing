import type { MetadataRoute } from "next"
import { publicSitemapPaths, sitemapLastModified } from "@/lib/product-pages"
import { SITE_URL } from "@/lib/site"
import { getProducts } from "@/lib/store-data"

export const revalidate = 60

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getProducts()

  return publicSitemapPaths(products).map((path) => {
    const lastModified = sitemapLastModified(path, products)
    return {
      url: path === "/" ? SITE_URL : `${SITE_URL}${path}`,
      ...(lastModified ? { lastModified } : {}),
      changeFrequency: "weekly" as const,
      priority: path === "/" ? 1 : 0.8,
    }
  })
}
