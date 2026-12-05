"use client";

import type { PricingTier } from "@alphacut/types";
import {
  AppIcon,
  Badge,
  Card,
  CheckmarkCircle02Icon,
  SectionHeader,
  Skeleton,
  SketchButton,
} from "@alphacut/ui";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import { getTelegramDmUrl } from "@/lib/env";

const FALLBACK_TIERS: PricingTier[] = [
  {
    id: "basic",
    tier: "basic",
    name: "Basic",
    tagline: "Clean, high-retention edits for consistent talking-head & short-form output.",
    startingPriceUsd: 45,
    customQuoteOnly: false,
    turnaroundLabel: "48–72 hours",
    features: [
      "Precision pacing & silence trimming",
      "Clean dynamic captions",
      "Color correction & audio leveling",
      "Delivery via external Drive / Frame.io link",
    ],
    highlighted: false,
    order: 1,
  },
  {
    id: "professional",
    tier: "professional",
    name: "Professional",
    tagline: "Motion callouts, custom sound design, and strong opening hooks engineered to convert.",
    startingPriceUsd: 95,
    customQuoteOnly: false,
    turnaroundLabel: "48 hours",
    features: [
      "Custom 3-second retention hook animation",
      "Layered B-roll & UI / motion callouts",
      "Bespoke SFX & music pacing",
      "Custom revision allowance per proposal",
    ],
    highlighted: true,
    order: 2,
  },
  {
    id: "premium",
    tier: "premium",
    name: "Premium",
    tagline: "Flagship viral breakdowns, SaaS launch edits, and cinematic storytelling.",
    startingPriceUsd: 220,
    customQuoteOnly: false,
    turnaroundLabel: "Priority turnaround",
    features: [
      "Frame-by-frame motion graphics & UI animation",
      "Dedicated founder review by Aymen & Amir",
      "Multi-aspect exports if scoped",
      "Direct Telegram fast-track delivery",
    ],
    highlighted: false,
    order: 3,
  },
  {
    id: "custom",
    tier: "custom",
    name: "Custom Retainer",
    tagline: "Monthly or weekly short-form & YouTube pipelines tailored to your publishing cadence.",
    startingPriceUsd: null,
    customQuoteOnly: true,
    turnaroundLabel: "Agreed in DM",
    features: [
      "Dedicated weekly editing slots",
      "Custom short-form + long-form bundle",
      "Direct Telegram DM channel with both co-founders",
      "Flexible manual settlement terms",
    ],
    highlighted: false,
    order: 4,
  },
];

export function PricingView() {
  const { data, isLoading } = useQuery({
    queryKey: ["public", "pricing"],
    queryFn: () => apiRequest<PricingTier[]>("/api/public/pricing"),
  });

  const tiers = data && data.length > 0 ? data : FALLBACK_TIERS;

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="ALPHA CUT → Packages"
        title="Pricing"
        numeral="02"
        subtitle="Transparent starting prices. Final quote, revision count, and deadline are locked inside your custom proposal after chatting in Telegram DM."
      />

      {isLoading ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-96 rounded-[18px]" />
          ))}
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {tiers.map((tier) => (
            <Card
              key={tier.id}
              variant={tier.highlighted ? "bento" : "default"}
              padding="lg"
              className="flex flex-col justify-between gap-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={tier.highlighted ? "accent" : "neutral"}>{tier.turnaroundLabel}</Badge>
                  {tier.highlighted && <Badge tone="leaf">Popular</Badge>}
                </div>

                <h2 className="font-doodle mt-4 text-[24px] text-[var(--ac-ink)]">{tier.name}</h2>
                <div className="mt-2 flex items-baseline gap-1.5">
                  {tier.customQuoteOnly || tier.startingPriceUsd === null ? (
                    <span className="text-[24px] font-extrabold text-[var(--ac-accent)]">
                      Custom Quote
                    </span>
                  ) : (
                    <>
                      <span className="font-mono-spec text-[12px] font-bold text-[var(--ac-ink-muted)]">
                        FROM
                      </span>
                      <span className="text-[30px] font-extrabold text-[var(--ac-ink)]">
                        ${tier.startingPriceUsd}
                      </span>
                    </>
                  )}
                </div>

                <p className="mt-2.5 text-[13px] leading-relaxed text-[var(--ac-ink-muted)]">
                  {tier.tagline}
                </p>

                <ul className="mt-5 space-y-2.5 border-t border-dashed border-[var(--ac-border-subtle)] pt-4">
                  {tier.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2 text-[13px]">
                      <AppIcon
                        icon={CheckmarkCircle02Icon}
                        size={16}
                        className="mt-0.5 shrink-0 text-[var(--ac-accent)]"
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <a
                href={getTelegramDmUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="flex justify-center"
              >
                <SketchButton
                  variant={tier.highlighted ? "alpha-bronze" : "alpha-cream"}
                  className="w-full"
                >
                  Discuss in DM
                </SketchButton>
              </a>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
