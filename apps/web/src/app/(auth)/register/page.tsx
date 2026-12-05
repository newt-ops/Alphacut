import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@alphacut/ui";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Register",
  path: "/register",
  noIndex: true,
});

export default function RegisterPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center px-4 py-12">
      <Card padding="lg" className="w-full">
        <h1 className="text-[24px] font-extrabold tracking-[-0.02em]">Create your account</h1>
        <p className="mt-1 text-[14px] text-[var(--color-text-secondary)]">
          Step 1: Email + Resend 6-digit OTP or Continue with Google. Step 2: Connect Telegram Bot.
        </p>
        <div className="mt-6 flex items-center justify-between text-[13px]">
          <Link href="/login" className="font-semibold text-[var(--color-accent-primary)]">
            Already registered?
          </Link>
          <Link href="/" className="text-[var(--color-text-secondary)]">
            Back home
          </Link>
        </div>
      </Card>
    </main>
  );
}
