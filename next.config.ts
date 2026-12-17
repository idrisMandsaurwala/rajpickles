import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    dangerouslyAllowSVG: true,
  },
  experimental: {
    optimizePackageImports: [
      "react",
      "next/link",
      "next/image",
    ],
  },
  // Remove custom headers to avoid pattern issues; rely on Next static asset caching or CDN
  headers: async () => {
    return []
  },
};

export default nextConfig;
