import type { Metadata } from "next";
import { Badge, Card } from "@alphacut/ui";
import { getTelegramDmUrl } from "@/lib/env";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Pricing",
  description:
    "Transparent starting prices across Basic, Professional, and Premium packages plus Custom Quotes for video editing retainers.",
  path: "/pricing",
});

const PACKAGES = [
  { name: "Basic", price: "Starting Price", note: "Ideal for crisp talking-head or short-form cuts" },
  { name: "Professional", price: "Starting Price", note: "Motion callouts, retention pacing, sound design" },
  { name: "Premium", price: "Custom Quote", note: "Full retainers, viral breakdowns & priority turnaround" },
];

export default function PricingPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <Badge tone="accent">Pricing</Badge>
      <h1 className="mt-3 text-[32px] font-extrabold tracking-[-0.025em]">
        Transparent Starting Packages
      </h1>
      <p className="mt-2 max-w-2xl text-[15px] text-[var(--color-text-secondary)]">
        Start with a package baseline, then lock exact scope, revision allowance, and deadline with
        us in Telegram DM.
      </p>

      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {PACKAGES.map((pkg) => (
          <Card key={pkg.name} padding="lg" className="flex flex-col justify-between gap-6">
            <div>
              <p className="text-[18px] font-bold">{pkg.name}</p>
              <p className="mt-1 text-[13px] font-semibold text-[var(--color-accent-primary)]">
                {pkg.price}
              </p>
              <p className="mt-3 text-[14px] text-[var(--color-text-secondary)]">{pkg.note}</p>
            </div>
            <a
              href={getTelegramDmUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center justify-center rounded-[12px] border border-[var(--color-border)] text-[13px] font-semibold hover:bg-[var(--color-bg-subtle)]"
            >
              Discuss in DM
            </a>
          </Card>
        ))}
      </div>
    </section>
  );
}
