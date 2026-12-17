import type { NextConfig } from "next";
import { mediaImageConfig } from "./src/lib/image-config";

const nextConfig: NextConfig = {
  /* config options here */
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Project and gallery images come from the backend's /media/ files (5.4).
  images: mediaImageConfig(process.env.NEXT_PUBLIC_API_BASE_URL),
  async headers() {
    return [
      // Signed draft previews (5.4): never indexed or stored.
      {
        source: "/preview/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Cache-Control", value: "no-store" },
        ],
      },
    ];
  },
};

export default nextConfig;
