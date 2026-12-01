import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/react";
import { SITE_URL } from "@/lib/siteMetadata";
import "./swing.css";

const title = "The Swing | Xavier Wong";
const description =
  "A rope swing under a big tree by a lake, drawn entirely in small coloured dots, like an old LED screen. Push the swing, tap the water for sparkles, and watch it follow the time of day and the seasons: pink blossom in spring, green in summer, falling leaves in autumn, snow in winter.";
// an autumn afternoon shot of the swing, shown when the /swing link is shared
const image = { url: "/swing-og.png", width: 1200, height: 630, alt: "The Swing: a rope swing under an autumn tree beside a lake, drawn in small coloured dots" };

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/swing",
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
  themeColor: "#0a1420",
};

// A fun side page with its own root layout, kept apart from Koi Valley and the classic site.
export default function SwingLayout({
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
