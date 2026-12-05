import type { Metadata } from "next";
import { Card } from "@alphacut/ui";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Disclaimer",
  description: "Portfolio performance and third-party platform disclaimers for AlphaCut.",
  path: "/disclaimer",
});

export default function DisclaimerPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <h1 className="text-[30px] font-extrabold tracking-[-0.02em]">Disclaimer</h1>
      <Card className="mt-6">
        <p className="text-[14px] leading-relaxed text-[var(--color-text-secondary)]">
          Portfolio performance highlights reflect past client campaigns and do not guarantee
          identical engagement or algorithmic reach on third-party platforms.
        </p>
      </Card>
    </section>
  );
}
