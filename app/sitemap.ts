import type { MetadataRoute } from "next"
import { publicSitemapPaths } from "@/lib/product-pages"
import { SITE_URL } from "@/lib/site"
import { getProducts } from "@/lib/store-data"

export const revalidate = 60

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getProducts()
  const lastModified = new Date()

  return publicSitemapPaths(products).map((path) => ({
    url: path === "/" ? SITE_URL : `${SITE_URL}${path}`,
    lastModified,
    changeFrequency: "weekly" as const,
    priority: path === "/" ? 1 : 0.8,
  }))
}
