import type { Metadata } from "next";
import Link from "next/link";
import { Badge, Card } from "@alphacut/ui";
import { getTelegramDmUrl, publicEnv } from "@/lib/env";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Retention-Engineered Video Editing",
  description:
    "AlphaCut is a video editing agency by Aymen and Amir specializing in high-retention short-form (9:16) and long-form (16:9) edits.",
  path: "/",
});

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: "AlphaCut",
  url: publicEnv.webUrl,
  email: "alphacutagency@gmail.com",
  founder: [
    { "@type": "Person", name: "Aymen", jobTitle: "Co-Founder & Video Editor" },
    { "@type": "Person", name: "Amir", jobTitle: "Co-Founder & Video Editor" },
  ],
  sameAs: [getTelegramDmUrl()],
};

export default function HomePage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
      />
      <div className="max-w-3xl">
        <Badge tone="accent">AlphaCut Agency</Badge>
        <h1 className="mt-4 text-[36px] font-extrabold leading-[1.08] tracking-[-0.03em] text-[var(--color-text-primary)] sm:text-[48px]">
          Retention-engineered video editing built for speed and scale.
        </h1>
        <p className="mt-4 text-[16px] leading-relaxed text-[var(--color-text-secondary)]">
          Founded by Aymen and Amir. Discuss your edit directly in Telegram DM, review custom
          proposals in one tap, and track every cut from edit to approval.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href={getTelegramDmUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center rounded-[14px] bg-[var(--color-accent-primary)] px-6 text-[15px] font-semibold text-[var(--color-accent-primary-text)] transition-transform active:scale-[0.98]"
          >
            Contact Us in DM
          </a>
          <Link
            href="/portfolio"
            className="inline-flex h-11 items-center rounded-[14px] border border-[var(--color-border)] bg-[var(--color-bg-card)] px-6 text-[15px] font-semibold text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-bg-subtle)]"
          >
            View Portfolio
          </Link>
        </div>
      </div>

      <div className="mt-14 grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--color-text-secondary)]">
            Formats
          </p>
          <p className="mt-2 text-[17px] font-semibold">Short-Form (9:16) &amp; Long-Form (16:9)</p>
        </Card>
        <Card>
          <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--color-text-secondary)]">
            Workflow
          </p>
          <p className="mt-2 text-[17px] font-semibold">DM Deal, Portal &amp; Telegram Mini App</p>
        </Card>
        <Card>
          <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--color-text-secondary)]">
            Delivery
          </p>
          <p className="mt-2 text-[17px] font-semibold">External Drive &amp; Frame.io Links</p>
        </Card>
      </div>
    </section>
  );
}
