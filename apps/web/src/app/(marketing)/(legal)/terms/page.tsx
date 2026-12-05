import type { Metadata } from "next";
import { Card } from "@alphacut/ui";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Terms of Service",
  description: "AlphaCut scope, revision rules, delivery, and manual settlement terms.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <h1 className="text-[30px] font-extrabold tracking-[-0.02em]">Terms of Service</h1>
      <Card className="mt-6">
        <p className="text-[14px] leading-relaxed text-[var(--color-text-secondary)]">
          Project scope, delivery timelines, revision allowances, and manual DM settlement terms are
          defined per accepted AlphaCut proposal. Contact: alphacutagency@gmail.com.
        </p>
      </Card>
    </section>
  );
}
