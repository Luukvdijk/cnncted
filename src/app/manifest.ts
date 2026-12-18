import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Cnncted",
    short_name: "Cnncted",
    description: "Creative marketing agency from Amsterdam: strategy, content, social and growth.",
    start_url: "/en",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#0e0e10",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
