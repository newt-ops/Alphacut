import type { Metadata } from "next";
import { Badge, Card } from "@alphacut/ui";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Client Portal",
  path: "/portal",
  noIndex: true,
});

export default function ClientPortalPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <Badge tone="accent">Client Portal</Badge>
      <h1 className="mt-3 text-[28px] font-extrabold tracking-[-0.02em]">Your Proposals &amp; Edits</h1>
      <p className="mt-1 text-[14px] text-[var(--color-text-secondary)]">
        Review proposals, track editing milestones, open delivery links, and manage your profile.
      </p>
      <Card className="mt-6">
        <p className="text-[14px] text-[var(--color-text-secondary)]">
          Client Portal workspace shell ready for Phase 5 implementation.
        </p>
      </Card>
    </main>
  );
}
