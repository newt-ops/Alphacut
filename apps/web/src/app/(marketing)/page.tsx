import type { Metadata } from "next";
import { HomeView } from "@/features/home/HomeView";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Retention-Engineered Video Editing",
  description:
    "AlphaCut is a video editing agency by Aymen and Amir specializing in high-retention short-form (9:16) and long-form (16:9) edits.",
  path: "/",
});

export default function HomeRoute() {
  return <HomeView />;
}
