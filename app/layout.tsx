import type React from "react"
import type { Metadata } from "next"
import { Cormorant_Garamond, Lato } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
})

const lato = Lato({
  subsets: ["latin"],
  weight: ["300", "400", "700"],
  variable: "--font-lato",
  display: "swap",
})

const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000"

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "UAY · Sabiduría Ancestral | Cosmética Consciente",
  description:
    "Cosmética consciente en Colombia. Aceite de Cacay 100% puro, prensado en frío, y Protector Solar Mineral FPS 70, seguro para los arrecifes. Menos pasos. Más intención.",
  keywords: [
    "UAY",
    "sabiduría ancestral",
    "aceite de cacay",
    "protector solar mineral FPS 70",
    "cosmética consciente",
    "reef safe",
    "cosmética Colombia",
  ],
  openGraph: {
    title: "UAY · Sabiduría Ancestral | Cosmética Consciente",
    description:
      "Aceite de Cacay 100% puro y Protector Solar Mineral FPS 70. Un ritual de día y noche, con respeto por la piel y por el océano.",
    locale: "es_CO",
    type: "website",
    images: [
      {
        url: "/images/uay-real-aceite-caja.jpg",
        width: 900,
        height: 1460,
        alt: "Aceite de Cacay UAY, oro líquido prensado en frío",
      },
    ],
  },
  icons: {
    icon: "/images/logo-dark.png",
    shortcut: "/images/logo-dark.png",
    apple: "/images/logo-dark.png",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" className={`${cormorant.variable} ${lato.variable}`}>
      <body className="font-sans antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  )
}
