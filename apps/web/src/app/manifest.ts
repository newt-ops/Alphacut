import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AlphaCut — Video Editing Agency",
    short_name: "AlphaCut",
    description:
      "Retention-engineered short-form and long-form video editing by Aymen and Amir.",
    start_url: "/",
    display: "standalone",
    background_color: "#F5F5F7",
    theme_color: "#451D13",
  };
}
