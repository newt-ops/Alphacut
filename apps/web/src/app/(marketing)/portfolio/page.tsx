import type { Metadata } from "next";
import { PortfolioView } from "@/features/portfolio/PortfolioView";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Portfolio",
  description:
    "Explore AlphaCut short-form (9:16) and long-form (16:9) edits across Viral Animation Breakdowns, SaaS Animations, Cinematic Short-Films, and more.",
  path: "/portfolio",
});

export default function PortfolioRoute() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <PortfolioView />
    </section>
  );
}
