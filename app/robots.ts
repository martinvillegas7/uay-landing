import type { MetadataRoute } from "next"
import { SITE_URL } from "@/lib/site"

const PRIVATE_PATHS = ["/admin", "/admin/", "/api/", "/api"]

const publicRule = {
  allow: "/",
  disallow: PRIVATE_PATHS,
}

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", ...publicRule },
      { userAgent: "Googlebot", ...publicRule },
      { userAgent: "OAI-SearchBot", ...publicRule },
      { userAgent: "GPTBot", ...publicRule },
      { userAgent: "PerplexityBot", ...publicRule },
      { userAgent: "ClaudeBot", ...publicRule },
      { userAgent: "Google-Extended", ...publicRule },
      { userAgent: "Applebot-Extended", ...publicRule },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
