import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/siteMetadata";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/pond`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/forest`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/swing`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/mind`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/waterfall`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/koi-valley/Xavier-Wong-Resume.pdf`, changeFrequency: "yearly", priority: 0.6 },
  ];
}
