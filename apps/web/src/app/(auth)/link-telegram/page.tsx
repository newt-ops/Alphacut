import type { Metadata } from "next";
import { LinkTelegramView } from "@/features/auth/LinkTelegramView";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Connect Telegram",
  path: "/link-telegram",
  noIndex: true,
});

export default function LinkTelegramRoute() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center px-4 py-12">
      <LinkTelegramView />
    </main>
  );
}
