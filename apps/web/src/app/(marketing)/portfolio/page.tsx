import type { Metadata } from "next";
import { Badge, Card } from "@alphacut/ui";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Portfolio",
  description:
    "Explore AlphaCut short-form (9:16) and long-form (16:9) edits across Viral Animation Breakdowns, SaaS Animations, Cinematic Short-Films, and more.",
  path: "/portfolio",
});

export default function PortfolioPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <Badge tone="accent">Portfolio</Badge>
      <h1 className="mt-3 text-[32px] font-extrabold tracking-[-0.025em]">Selected Work</h1>
      <p className="mt-2 max-w-2xl text-[15px] text-[var(--color-text-secondary)]">
        Filterable 9:16 short-form and 16:9 long-form edits across our five signature styles will
        load here from MongoDB and Cloudinary.
      </p>
      <Card className="mt-8">
        <p className="text-[14px] text-[var(--color-text-secondary)]">
          Phase 4 will populate the interactive filterable portfolio grid and playback modal.
        </p>
      </Card>
    </section>
  );
}
