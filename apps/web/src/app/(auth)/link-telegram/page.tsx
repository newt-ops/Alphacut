import type { Metadata } from "next";
import Link from "next/link";
import { Badge, Card } from "@alphacut/ui";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Connect Telegram",
  path: "/link-telegram",
  noIndex: true,
});

export default function LinkTelegramPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center px-4 py-12">
      <Card padding="lg" className="w-full">
        <Badge tone="accent">Step 2</Badge>
        <h1 className="mt-3 text-[24px] font-extrabold tracking-[-0.02em]">
          Connect Telegram Bot
        </h1>
        <p className="mt-1 text-[14px] text-[var(--color-text-secondary)]">
          Bind your AlphaCut account with @alpha_cut_bot for proposal alerts and fast Mini App
          actions, or skip for now.
        </p>
        <div className="mt-6">
          <Link href="/portal" className="text-[13px] font-semibold text-[var(--color-accent-primary)]">
            Skip for now and go to Portal
          </Link>
        </div>
      </Card>
    </main>
  );
}
