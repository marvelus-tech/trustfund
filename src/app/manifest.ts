import type { MetadataRoute } from "next";

import { descriptions } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: SITE_NAME,
    description: descriptions.layout,
    start_url: "/",
    display: "standalone",
    background_color: "#2775CA",
    theme_color: "#1F5F9E",
    icons: [
      {
        src: "/marketing/brand/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/marketing/brand/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}