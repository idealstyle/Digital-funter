import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Digital Funter",
    short_name: "Digital Funter",
    description: "An open-source AI assistant for learning, research, and responsible digital exploration.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#fbf8ff",
    theme_color: "#6d28d9",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" }
    ],
  };
}
