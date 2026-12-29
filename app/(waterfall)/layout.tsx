import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/react";
import { SITE_URL } from "@/lib/siteMetadata";
import "./waterfall.css";

const title = "The Waterfall | Xavier Wong";
const description =
  "A waterfall made of points of light between two flowering cliffs. Hold back the water with your hand and the koi will climb it. Some of them make it over the top.";
// a night shot with a jade dragon over the falls, shown when the /waterfall link is shared
const image = { url: "/waterfall-og.jpg", width: 1200, height: 630, alt: "The Waterfall: a glowing blue waterfall between two flowering cliffs, koi in the pool and a jade dragon winding down past the moon" };

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/waterfall",
    siteName: "Xavier Wong Portfolio",
    title,
    description,
    images: [image],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [image.url],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#02030a",
};

// A fun side page with its own root layout, kept apart from Koi Valley and the classic site.
export default function WaterfallLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@500;700;800&family=Zen+Kaku+Gothic+New:wght@400;500;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap"
        />
      </head>
      <body suppressHydrationWarning>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
