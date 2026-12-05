import type { Metadata } from "next";
import { PricingView } from "@/features/pricing/PricingView";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Pricing",
  description:
    "Transparent starting prices across Basic, Professional, and Premium packages plus Custom Quotes for video editing retainers.",
  path: "/pricing",
});

export default function PricingRoute() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <PricingView />
    </section>
  );
}
