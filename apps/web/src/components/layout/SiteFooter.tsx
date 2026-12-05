import Link from "next/link";
import { getTelegramDmUrl } from "@/lib/env";

const LEGAL_LINKS = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
  { href: "/disclaimer", label: "Disclaimer" },
  { href: "/cookies", label: "Cookie Policy" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--color-bg-card)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="text-[16px] font-extrabold tracking-[-0.02em] text-[var(--color-text-primary)]">
            AlphaCut
          </p>
          <p className="mt-1 text-[13px] text-[var(--color-text-secondary)]">
            Video editing agency by Aymen &amp; Amir.{" "}
            <a
              href={getTelegramDmUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[var(--color-accent-primary)] underline-offset-4 hover:underline"
            >
              DM @Alphacut_co
            </a>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-[13px] text-[var(--color-text-secondary)]">
          {LEGAL_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="transition-colors hover:text-[var(--color-text-primary)]"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
