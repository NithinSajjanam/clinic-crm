import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Clinic Lead CRM",
    short_name: "Clinic CRM",
    description: "Reply to every clinic enquiry in under a minute — and never miss a follow-up.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#f4f4f8",
    theme_color: "#4f46e5",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/logo.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
}
