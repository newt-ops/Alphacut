"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AlphaCutMonogram,
  AppIcon,
  Logout01Icon,
  Moon02Icon,
  Sun03Icon,
  TelegramIcon,
  UserIcon,
} from "@alphacut/ui";
import { useAlphaTheme } from "@/components/providers/ThemeProvider";
import { useCurrentUser, useSignOut } from "@/lib/auth";
import { getTelegramDmUrl } from "@/lib/env";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/about", label: "About Us" },
  { href: "/pricing", label: "Pricing" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useAlphaTheme();
  const { data: user } = useCurrentUser();
  const signOut = useSignOut();

  const handleLogout = async () => {
    await signOut();
    router.push("/");
  };

  return (
    <header className="sticky top-3 z-40 mx-auto w-full max-w-6xl px-3 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-full border-[2.5px] border-[var(--ac-border)] bg-[var(--ac-surface)]/95 px-4 py-2.5 backdrop-blur-md [box-shadow:var(--ac-shadow-capsule)]">
        <Link href="/" className="inline-flex items-center gap-2.5">
          <AlphaCutMonogram size="sm" />
          <span className="font-doodle text-[18px] text-[var(--ac-ink)]">ALPHA CUT</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-3.5 py-1.5 text-[13px] font-bold transition-colors ${
                  active
                    ? "border-[1.5px] border-[var(--ac-border)] bg-[var(--ac-surface-muted)] text-[var(--ac-ink)]"
                    : "text-[var(--ac-ink-muted)] hover:text-[var(--ac-ink)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle Studio Cream and Dark Editing Suite theme"
            title={theme === "cream" ? "Switch to Dark Editing Suite" : "Switch to Studio Cream"}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border-2 border-[var(--ac-border)] bg-[var(--ac-surface-muted)] px-3 text-[12px] font-bold text-[var(--ac-ink)] transition-transform hover:-translate-y-[1px] cursor-pointer"
          >
            <AppIcon icon={theme === "cream" ? Sun03Icon : Moon02Icon} size={15} />
            <span className="font-mono-spec hidden sm:inline">
              {theme === "cream" ? "Cream" : "Dark"}
            </span>
          </button>

          {user ? (
            <>
              <Link
                href={user.role === "super_admin" ? "/admin" : "/portal"}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border-2 border-[var(--ac-border)] bg-[var(--ac-surface-muted)] px-3.5 text-[13px] font-bold text-[var(--ac-ink)] transition-colors hover:bg-[var(--ac-accent)] hover:text-[var(--ac-accent-contrast)]"
              >
                <AppIcon icon={UserIcon} size={14} />
                <span>{user.role === "super_admin" ? "Admin ERP" : "Portal"}</span>
              </Link>
              <button
                type="button"
                onClick={() => void handleLogout()}
                aria-label="Sign out"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-[var(--ac-border-subtle)] bg-[var(--ac-surface)] text-[var(--ac-ink-muted)] hover:border-[var(--ac-border)] hover:text-[var(--ac-ink)] cursor-pointer"
              >
                <AppIcon icon={Logout01Icon} size={15} />
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="inline-flex h-9 items-center rounded-full border-2 border-[var(--ac-border)] bg-[var(--ac-surface)] px-3.5 text-[13px] font-bold text-[var(--ac-ink)] transition-colors hover:bg-[var(--ac-surface-muted)]"
            >
              Sign In
            </Link>
          )}

          <a
            href={getTelegramDmUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border-2 border-[var(--ac-border)] bg-[var(--ac-sky)] px-3.5 text-[13px] font-bold text-[var(--ac-sky-ink)] transition-transform hover:-translate-y-[1px]"
          >
            <AppIcon icon={TelegramIcon} size={15} />
            <span className="hidden sm:inline">DM Us</span>
          </a>
        </div>
      </div>

      {/* Mobile horizontal nav strip */}
      <nav
        aria-label="Mobile navigation"
        className="mt-2 flex items-center justify-center gap-1 overflow-x-auto md:hidden"
      >
        {NAV_LINKS.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-full px-3 py-1 text-[12px] font-bold ${
                active
                  ? "border border-[var(--ac-border)] bg-[var(--ac-surface)] text-[var(--ac-ink)]"
                  : "text-[var(--ac-ink-muted)]"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
