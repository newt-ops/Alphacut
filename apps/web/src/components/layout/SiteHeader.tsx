import Link from "next/link";
import { getTelegramDmUrl } from "@/lib/env";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/about", label: "About Us" },
  { href: "/pricing", label: "Pricing" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[var(--color-bg-card)]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="text-[18px] font-extrabold tracking-[-0.03em] text-[var(--color-text-primary)]"
        >
          AlphaCut
        </Link>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-[14px] font-medium text-[var(--color-text-secondary)] transition-colors hover:text-[var(--color-text-primary)]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/login"
            className="inline-flex h-9 items-center rounded-[12px] border border-[var(--color-border)] bg-[var(--color-bg-card)] px-3.5 text-[13px] font-semibold text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-bg-subtle)]"
          >
            Sign In
          </Link>
          <a
            href={getTelegramDmUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center rounded-[12px] bg-[var(--color-accent-primary)] px-4 text-[13px] font-semibold text-[var(--color-accent-primary-text)] transition-transform active:scale-[0.98]"
          >
            Contact in DM
          </a>
        </div>
      </div>
    </header>
  );
}
