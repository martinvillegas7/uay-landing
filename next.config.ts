import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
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
    return [
      { source: "/llms.txt", headers: publicCache },
      { source: "/robots.txt", headers: publicCache },
      { source: "/sitemap.xml", headers: publicCache },
    ];
  },
};

export default nextConfig;
