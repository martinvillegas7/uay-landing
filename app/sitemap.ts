import type { MetadataRoute } from "next"
import { SITE_URL } from "@/lib/site"

export const revalidate = 60

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
  ]
}
