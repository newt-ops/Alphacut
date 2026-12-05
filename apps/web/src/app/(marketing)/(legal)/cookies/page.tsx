import type { Metadata } from "next";
import { Card } from "@alphacut/ui";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Cookie Policy",
  description: "Details on essential session and CSRF cookies used by AlphaCut.",
  path: "/cookies",
});

export default function CookiesPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <h1 className="text-[30px] font-extrabold tracking-[-0.02em]">Cookie Policy</h1>
      <Card className="mt-6">
        <p className="text-[14px] leading-relaxed text-[var(--color-text-secondary)]">
          AlphaCut uses strictly necessary HttpOnly session and CSRF cookies for secure
          authentication. No third-party advertising cookies are used.
        </p>
      </Card>
    </section>
  );
}
