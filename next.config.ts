import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [],
  },
  // The ASCII tank started life as /aquarium before it was renamed The Pond.
  async redirects() {
    return [
      { source: "/aquarium", destination: "/pond", permanent: true },
      // The share images used to be PNGs; links shared back then still ask for them.
      { source: "/:name(og|pond-og|forest-og|swing-og).png", destination: "/:name.jpg", permanent: true },
    ];
  },
};

export default nextConfig;


