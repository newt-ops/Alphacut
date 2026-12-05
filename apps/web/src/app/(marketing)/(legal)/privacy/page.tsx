import type { Metadata } from "next";
import { Card } from "@alphacut/ui";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Privacy Policy",
  description: "How AlphaCut collects, stores, and protects account and project data.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <h1 className="text-[30px] font-extrabold tracking-[-0.02em]">Privacy Policy</h1>
      <Card className="mt-6">
        <p className="text-[14px] leading-relaxed text-[var(--color-text-secondary)]">
          AlphaCut Video Editing Agency collects only the account, Telegram link, and project
          metadata necessary to deliver editing services. Contact: alphacutagency@gmail.com.
        </p>
      </Card>
    </section>
  );
}
