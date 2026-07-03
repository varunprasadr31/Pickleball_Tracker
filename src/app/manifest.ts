import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Pickleball Tracker",
    short_name: "Pickleball",
    description:
      "Log pickleball games, review weekly trends, and get quick coaching suggestions.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#f5f1e9",
    theme_color: "#0e6958",
    icons: [
      {
        src: "/icon",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
