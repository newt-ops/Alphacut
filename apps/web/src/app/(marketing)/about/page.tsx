import type { Metadata } from "next";
import { AboutView } from "@/features/about/AboutView";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "About Us",
  description: "Meet Aymen and Amir, Co-Founders & Video Editors behind AlphaCut.",
  path: "/about",
});

export default function AboutRoute() {
  return <AboutView />;
}
