import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    minimumCacheTTL: 60 * 60 * 24 * 7,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.public.blob.vercel-storage.com",
      },
    ],
  },
  async headers() {
    const publicCache = [
      {
        key: "Cache-Control",
        value: "public, s-maxage=60, stale-while-revalidate=86400",
      },
    ];
    const staticAssetCache = [
      {
        key: "Cache-Control",
        value: "public, max-age=604800, stale-while-revalidate=86400",
      },
    ];
    return [
      { source: "/llms.txt", headers: publicCache },
      { source: "/robots.txt", headers: publicCache },
      { source: "/sitemap.xml", headers: publicCache },
      { source: "/images/:path*", headers: staticAssetCache },
      { source: "/opengraph-image.jpg", headers: staticAssetCache },
      { source: "/twitter-image.jpg", headers: staticAssetCache },
    ];
  },
};

export default nextConfig;
