import type { Metadata } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/react";
import "./globals.css";
import { siteMetadata } from "@/lib/siteMetadata";

// Google's own latin files, kept here so a build never has to download them.
// Each file holds every weight in its range.
const outfit = localFont({
  src: "./fonts/outfit-latin.woff2",
  weight: "300 800",
  variable: "--font-outfit",
});

const inter = localFont({
  src: "./fonts/inter-latin.woff2",
  weight: "300 600",
  variable: "--font-inter",
});

export const metadata: Metadata = siteMetadata;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${outfit.variable} ${inter.variable} antialiased overflow-x-hidden`}
      >
        {children}
        <Analytics />
      </body>
    </html>
  );
}

