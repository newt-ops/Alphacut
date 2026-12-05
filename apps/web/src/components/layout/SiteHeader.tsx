"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AlphaCutMonogram,
  AppIcon,
  Logout01Icon,
  Moon02Icon,
  SketchButton,
  Sun03Icon,
  UserIcon,
} from "@alphacut/ui";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAlphaTheme } from "@/components/providers/ThemeProvider";
import { useCurrentUser, useSignOut } from "@/lib/auth";
import { getTelegramDmUrl } from "@/lib/env";

const NAV_LINKS = [
  { href: "/", label: "Home", code: "01" },
  { href: "/portfolio", label: "Portfolio", code: "02" },
  { href: "/about", label: "About Us", code: "03" },
  { href: "/pricing", label: "Pricing", code: "04" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useAlphaTheme();
  const { data: user } = useCurrentUser();
  const signOut = useSignOut();

  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [pillStyle, setPillStyle] = useState<{ left: number; width: number; visible: boolean }>({
    left: 0,
    width: 0,
    visible: false,
  });

  const capsuleRef = useRef<HTMLElement | null>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  const updateActivePill = useCallback(() => {
    const activeLink = linkRefs.current[pathname];
    if (!activeLink || !capsuleRef.current || capsuleRef.current.offsetParent === null) {
      setPillStyle((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }
    setPillStyle({
      left: activeLink.offsetLeft,
      width: activeLink.offsetWidth,
      visible: true,
    });
  }, [pathname]);

  useEffect(() => {
    const raf = window.requestAnimationFrame(updateActivePill);
    window.addEventListener("resize", updateActivePill);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", updateActivePill);
    };
  }, [updateActivePill]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const handleLogout = async () => {
    await signOut();
    setDrawerOpen(false);
    router.push("/");
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full px-4 transition-all duration-300 sm:px-6 ${
        scrolled ? "py-2.5" : "py-4"
      }`}
    >
      <div className="mx-auto flex max-w-[1260px] items-center justify-between gap-4">
        {/* Zone 1: Left Brand Lockup */}
        <Link href="/" className="group inline-flex shrink-0 items-center gap-2.5">
          <AlphaCutMonogram
            size="md"
            className="rounded-[11px] bg-[var(--ac-surface)] text-[var(--ac-ink)] [box-shadow:3px_3px_0px_var(--ac-border)] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105"
          />
          <span className="flex items-baseline gap-2">
            <span className="text-[20px] font-extrabold tracking-[-0.03em] text-[var(--ac-ink)]">
              Alpha Cut<span className="text-[var(--ac-accent)]">.</span>
            </span>
            <span className="font-mono-spec hidden rounded-full border-[1.5px] border-[var(--ac-border)] bg-[var(--ac-surface-muted)] px-2 py-0.5 text-[10px] font-bold tracking-[0.12em] text-[var(--ac-ink-muted)] lg:inline-block">
              STUDIO
            </span>
          </span>
        </Link>

        {/* Zone 2: Center Floating Pill Capsule */}
        <nav
          ref={capsuleRef}
          aria-label="Primary navigation"
          className="relative hidden items-center gap-1 rounded-full border-[1.5px] border-[var(--ac-border)] bg-[var(--ac-surface)]/88 p-1.5 backdrop-blur-md [box-shadow:var(--ac-shadow-capsule)] md:inline-flex"
        >
          <span
            aria-hidden="true"
            style={{
              width: `${pillStyle.width}px`,
              transform: `translateX(${pillStyle.left}px)`,
              opacity: pillStyle.visible ? 1 : 0,
              transition:
                "transform 0.38s var(--ac-spring), width 0.38s var(--ac-spring), opacity 0.2s ease",
            }}
            className="pointer-events-none absolute bottom-1.5 left-0 top-1.5 rounded-full bg-[var(--ac-accent)]"
          />

          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                ref={(el) => {
                  linkRefs.current[item.href] = el;
                }}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative z-10 whitespace-nowrap rounded-full px-4 py-1.5 text-[13.5px] font-semibold transition-colors ${
                  active
                    ? "font-bold text-[var(--ac-accent-contrast)]"
                    : "text-[var(--ac-ink-muted)] hover:text-[var(--ac-ink)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Right Controls */}
        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle Studio Cream and Dark Editing Suite theme"
            title={theme === "cream" ? "Switch to Dark Editing Suite" : "Switch to Studio Cream"}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 border-[var(--ac-border)] bg-[var(--ac-surface)] text-[var(--ac-ink)] [box-shadow:3px_3px_0px_var(--ac-border)] transition-all hover:-translate-x-[1px] hover:-translate-y-[1px] hover:bg-[var(--ac-surface-muted)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
          >
            <AppIcon icon={theme === "cream" ? Sun03Icon : Moon02Icon} size={18} />
          </button>

          {user ? (
            <div className="hidden items-center gap-2 sm:inline-flex">
              <Link
                href={user.role === "super_admin" ? "/admin" : "/portal"}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border-2 border-[var(--ac-border)] bg-[var(--ac-surface)] px-3.5 text-[13px] font-bold text-[var(--ac-ink)] [box-shadow:3px_3px_0px_var(--ac-border)] transition-all hover:bg-[var(--ac-surface-muted)]"
              >
                <AppIcon icon={UserIcon} size={15} />
                <span>{user.role === "super_admin" ? "Admin" : "Portal"}</span>
              </Link>
              <button
                type="button"
                onClick={() => void handleLogout()}
                aria-label="Sign out"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 border-[var(--ac-border)] bg-[var(--ac-surface)] text-[var(--ac-ink-muted)] [box-shadow:3px_3px_0px_var(--ac-border)] hover:text-[var(--ac-ink)]"
              >
                <AppIcon icon={Logout01Icon} size={16} />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="hidden h-10 items-center rounded-full border-2 border-[var(--ac-border)] bg-[var(--ac-surface)] px-4 text-[13px] font-bold text-[var(--ac-ink)] [box-shadow:3px_3px_0px_var(--ac-border)] transition-all hover:bg-[var(--ac-surface-muted)] sm:inline-flex"
            >
              Sign In
            </Link>
          )}

          <a
            href={getTelegramDmUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden md:inline-flex"
          >
            <SketchButton variant="alpha-bronze" className="px-5 py-2.5">
              BOOK A CUT →
            </SketchButton>
          </a>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-label="Toggle menu"
            aria-expanded={drawerOpen}
            className="inline-flex h-10 w-10 cursor-pointer flex-col items-center justify-center gap-[4.5px] rounded-full border-2 border-[var(--ac-border)] bg-[var(--ac-surface)] text-[var(--ac-ink)] [box-shadow:3px_3px_0px_var(--ac-border)] md:hidden"
          >
            <span
              className={`h-[2px] w-4 rounded-full bg-current transition-transform ${
                drawerOpen ? "translate-y-[6.5px] rotate-45" : ""
              }`}
            />
            <span
              className={`h-[2px] w-4 rounded-full bg-current transition-opacity ${
                drawerOpen ? "opacity-0" : ""
              }`}
            />
            <span
              className={`h-[2px] w-4 rounded-full bg-current transition-transform ${
                drawerOpen ? "-translate-y-[6.5px] -rotate-45" : ""
              }`}
            />
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-label="Mobile Navigation"
          className="mx-auto mt-3 flex max-w-[1260px] flex-col gap-2 rounded-[22px] border-[2.5px] border-[var(--ac-border)] bg-[var(--ac-surface)] p-4 [box-shadow:var(--ac-shadow-card)] md:hidden"
        >
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setDrawerOpen(false)}
                className={`flex items-center justify-between rounded-[14px] border-2 px-4 py-2.5 text-[15px] font-bold ${
                  active
                    ? "border-[var(--ac-border)] bg-[var(--ac-surface-muted)] text-[var(--ac-ink)]"
                    : "border-transparent text-[var(--ac-ink-muted)]"
                }`}
              >
                <span>{item.label}</span>
                <span className="font-mono-spec text-[12px] text-[var(--ac-accent)]">
                  {item.code}
                </span>
              </Link>
            );
          })}

          <div className="flex flex-col gap-2 border-t-[1.5px] border-dashed border-[var(--ac-border-subtle)] pt-3">
            <Link
              href={user ? (user.role === "super_admin" ? "/admin" : "/portal") : "/login"}
              onClick={() => setDrawerOpen(false)}
              className="flex h-10 items-center justify-center rounded-[12px] border-2 border-[var(--ac-border)] bg-[var(--ac-surface-muted)] text-[14px] font-bold"
            >
              {user
                ? user.role === "super_admin"
                  ? "Open Admin ERP"
                  : "Open Client Portal"
                : "Sign In / Register"}
            </Link>
            <a
              href={getTelegramDmUrl()}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setDrawerOpen(false)}
              className="flex justify-center"
            >
              <SketchButton variant="alpha-bronze" className="w-full">
                BOOK A CUT →
              </SketchButton>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
