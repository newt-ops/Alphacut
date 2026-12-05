import type { Metadata } from "next";
import { Badge, Card } from "@alphacut/ui";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "About Us",
  description:
    "Meet Aymen and Amir, Co-Founders & Video Editors behind AlphaCut.",
  path: "/about",
});

const FOUNDERS = [
  { name: "Aymen", role: "Co-Founder & Video Editor" },
  { name: "Amir", role: "Co-Founder & Video Editor" },
];

export default function AboutPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <Badge tone="accent">About Us</Badge>
      <h1 className="mt-3 text-[32px] font-extrabold tracking-[-0.025em]">Meet the Co-Founders</h1>
      <p className="mt-2 max-w-2xl text-[15px] text-[var(--color-text-secondary)]">
        AlphaCut is run directly by Aymen and Amir — zero middlemen, fast iteration, and tight
        creative alignment from DM to final cut.
      </p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        {FOUNDERS.map((founder) => (
          <Card key={founder.name} padding="lg">
            <p className="text-[20px] font-bold tracking-[-0.015em]">{founder.name}</p>
            <p className="mt-1 text-[14px] font-medium text-[var(--color-accent-primary)]">
              {founder.role}
            </p>
          </Card>
        ))}
      </div>
    </section>
  );
}
