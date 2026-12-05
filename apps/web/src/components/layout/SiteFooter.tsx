import Link from "next/link";
import { AlphaCutMonogram, AppIcon, TelegramIcon } from "@alphacut/ui";
import { getTelegramDmUrl } from "@/lib/env";

const LEGAL_LINKS = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
  { href: "/disclaimer", label: "Disclaimer" },
  { href: "/cookies", label: "Cookie Policy" },
];

export function SiteFooter() {
  return (
    <footer className="mx-auto mt-16 w-full max-w-6xl px-4 pb-10 sm:px-6">
      <div className="rounded-[20px] border-[3px] border-[var(--ac-border)] bg-[var(--ac-surface)] p-6 [box-shadow:var(--ac-shadow-card)] sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <AlphaCutMonogram size="md" />
            <div>
              <p className="font-doodle text-[20px] text-[var(--ac-ink)]">ALPHA CUT</p>
              <p className="mt-0.5 text-[13px] text-[var(--ac-ink-muted)]">
                Co-founded by Aymen &amp; Amir.{" "}
                <a
                  href={getTelegramDmUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-[var(--ac-accent)] underline-offset-4 hover:underline"
                >
                  <AppIcon icon={TelegramIcon} size={13} />
                  @Alphacut_co
                </a>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-[13px] font-semibold text-[var(--ac-ink-muted)]">
            {LEGAL_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="transition-colors hover:text-[var(--ac-ink)]"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-6 border-t-[1.5px] border-dashed border-[var(--ac-border-subtle)] pt-4 text-[12px] text-[var(--ac-ink-muted)]">
          <span className="font-mono-spec">© {new Date().getFullYear()} AlphaCut Agency. All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
}
