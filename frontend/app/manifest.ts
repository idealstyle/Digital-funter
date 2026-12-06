import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "IDEAL SOURCE",
    short_name: "IDEAL SOURCE",
    description: "Intelligence for Everyone. Knowledge Without Borders.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#fffdfb",
    theme_color: "#985d66",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
