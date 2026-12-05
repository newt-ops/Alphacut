import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@alphacut/ui";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Sign In",
  path: "/login",
  noIndex: true,
});

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center px-4 py-12">
      <Card padding="lg" className="w-full">
        <h1 className="text-[24px] font-extrabold tracking-[-0.02em]">Sign in to AlphaCut</h1>
        <p className="mt-1 text-[14px] text-[var(--color-text-secondary)]">
          Email/password and Continue with Google authentication will be wired in Phase 3 &amp; 5.
        </p>
        <div className="mt-6 flex items-center justify-between text-[13px]">
          <Link href="/register" className="font-semibold text-[var(--color-accent-primary)]">
            Create an account
          </Link>
          <Link href="/" className="text-[var(--color-text-secondary)]">
            Back home
          </Link>
        </div>
      </Card>
    </main>
  );
}
