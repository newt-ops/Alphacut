"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AlphaCutMonogram,
  AppIcon,
  GlassHeaderShell,
  Logout01Icon,
  Moon02Icon,
  SketchButton,
  Sun03Icon,
  TelegramIcon,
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

function CenterNavCapsule({ collapsed }: { collapsed: boolean }) {
  const pathname = usePathname();
  const capsuleRef = useRef<HTMLElement | null>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [pillStyle, setPillStyle] = useState<{ left: number; width: number; visible: boolean }>({
    left: 0,
    width: 0,
    visible: false,
  });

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
    const timer = window.setTimeout(updateActivePill, 340);

    let ro: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined" && capsuleRef.current) {
      ro = new ResizeObserver(updateActivePill);
      ro.observe(capsuleRef.current);
    }

    window.addEventListener("resize", updateActivePill);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      ro?.disconnect();
      window.removeEventListener("resize", updateActivePill);
    };
  }, [updateActivePill, collapsed]);

  return (
    <nav
      ref={capsuleRef}
      aria-label="Primary navigation"
      className={`relative inline-flex items-center rounded-full border-[1.5px] border-[var(--ac-border-subtle)] bg-[var(--ac-surface-muted)]/60 backdrop-blur-md transition-all duration-300 ${
        collapsed ? "gap-0.5 p-1" : "gap-1 p-1.5"
      }`}
    >
      <span
        aria-hidden="true"
        style={{
          width: `${pillStyle.width}px`,
          transform: `translateX(${pillStyle.left}px)`,
          opacity: pillStyle.visible ? 1 : 0,
          transition:
            "transform 0.36s var(--ac-spring), width 0.36s var(--ac-spring), opacity 0.2s ease",
        }}
        className={`pointer-events-none absolute left-0 rounded-full bg-[var(--ac-accent)] ${
          collapsed ? "bottom-1 top-1" : "bottom-1.5 top-1.5"
        }`}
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
            className={`relative z-10 whitespace-nowrap rounded-full font-semibold transition-all duration-200 ${
              collapsed ? "px-3 py-1 text-[12.5px]" : "px-4 py-1.5 text-[13.5px]"
            } ${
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
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useAlphaTheme();
  const { data: user } = useCurrentUser();
  const signOut = useSignOut();

  const [drawerOpen, setDrawerOpen] = useState(false);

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
    <GlassHeaderShell
      leftSlot={(collapsed) => (
        <Link href="/" className="group inline-flex items-center gap-2">
          <AlphaCutMonogram
            size={collapsed ? "sm" : "md"}
            className="rounded-[10px] bg-[var(--ac-surface)] text-[var(--ac-ink)] [box-shadow:2px_2px_0px_var(--ac-border)] transition-all duration-300 group-hover:-rotate-6 group-hover:scale-105"
          />
          <span className="flex items-baseline gap-2">
            <span
              className={`font-extrabold tracking-[-0.03em] text-[var(--ac-ink)] transition-all duration-300 ${
                collapsed ? "text-[16px]" : "text-[19px]"
              }`}
            >
              Alpha Cut<span className="text-[var(--ac-accent)]">.</span>
            </span>
            {!collapsed && (
              <span className="font-mono-spec hidden rounded-full border-[1.5px] border-[var(--ac-border)] bg-[var(--ac-surface-muted)] px-2 py-0.5 text-[10px] font-bold tracking-[0.12em] text-[var(--ac-ink-muted)] lg:inline-block">
                STUDIO
              </span>
            )}
          </span>
        </Link>
      )}
      centerSlot={(collapsed) => <CenterNavCapsule collapsed={collapsed} />}
      rightSlot={(collapsed) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle Studio Cream and Dark Editing Suite theme"
            title={theme === "cream" ? "Switch to Dark Editing Suite" : "Switch to Studio Cream"}
            className={`inline-flex cursor-pointer items-center justify-center rounded-full border-2 border-[var(--ac-border)] bg-[var(--ac-surface)] text-[var(--ac-ink)] [box-shadow:2px_2px_0px_var(--ac-border)] transition-all hover:bg-[var(--ac-surface-muted)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none ${
              collapsed ? "h-8 w-8" : "h-10 w-10"
            }`}
          >
            <AppIcon icon={theme === "cream" ? Sun03Icon : Moon02Icon} size={collapsed ? 15 : 18} />
          </button>

          {user ? (
            <div className="hidden items-center gap-1.5 sm:inline-flex">
              <Link
                href={user.role === "super_admin" ? "/admin" : "/portal"}
                className={`inline-flex items-center gap-1.5 rounded-full border-2 border-[var(--ac-border)] bg-[var(--ac-surface)] font-bold text-[var(--ac-ink)] [box-shadow:2px_2px_0px_var(--ac-border)] transition-all hover:bg-[var(--ac-surface-muted)] ${
                  collapsed ? "h-8 px-3 text-[12px]" : "h-10 px-3.5 text-[13px]"
                }`}
              >
                <AppIcon icon={UserIcon} size={collapsed ? 13 : 15} />
                <span>{user.role === "super_admin" ? "Admin" : "Portal"}</span>
              </Link>
              <button
                type="button"
                onClick={() => void handleLogout()}
                aria-label="Sign out"
                className={`inline-flex cursor-pointer items-center justify-center rounded-full border-2 border-[var(--ac-border)] bg-[var(--ac-surface)] text-[var(--ac-ink-muted)] [box-shadow:2px_2px_0px_var(--ac-border)] hover:text-[var(--ac-ink)] ${
                  collapsed ? "h-8 w-8" : "h-10 w-10"
                }`}
              >
                <AppIcon icon={Logout01Icon} size={collapsed ? 14 : 16} />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className={`hidden items-center rounded-full border-2 border-[var(--ac-border)] bg-[var(--ac-surface)] font-bold text-[var(--ac-ink)] [box-shadow:2px_2px_0px_var(--ac-border)] transition-all hover:bg-[var(--ac-surface-muted)] sm:inline-flex ${
                collapsed ? "h-8 px-3 text-[12px]" : "h-10 px-4 text-[13px]"
              }`}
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
            {collapsed ? (
              <span className="inline-flex h-8 items-center gap-1.5 rounded-full border-2 border-[var(--ac-border)] bg-[var(--ac-accent)] px-3.5 text-[12px] font-bold text-[var(--ac-accent-contrast)] [box-shadow:2px_2px_0px_var(--ac-border)] transition-transform hover:-translate-y-[1px]">
                <AppIcon icon={TelegramIcon} size={13} />
                Book Cut
              </span>
            ) : (
              <SketchButton variant="alpha-bronze" className="px-4 py-2">
                BOOK A CUT →
              </SketchButton>
            )}
          </a>

          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-label="Toggle menu"
            aria-expanded={drawerOpen}
            className={`inline-flex cursor-pointer flex-col items-center justify-center gap-[4px] rounded-full border-2 border-[var(--ac-border)] bg-[var(--ac-surface)] text-[var(--ac-ink)] [box-shadow:2px_2px_0px_var(--ac-border)] md:hidden ${
              collapsed ? "h-8 w-8" : "h-10 w-10"
            }`}
          >
            <span
              className={`h-[2px] w-4 rounded-full bg-current transition-transform ${
                drawerOpen ? "translate-y-[6px] rotate-45" : ""
              }`}
            />
            <span
              className={`h-[2px] w-4 rounded-full bg-current transition-opacity ${
                drawerOpen ? "opacity-0" : ""
              }`}
            />
            <span
              className={`h-[2px] w-4 rounded-full bg-current transition-transform ${
                drawerOpen ? "-translate-y-[6px] -rotate-45" : ""
              }`}
            />
          </button>
        </div>
      )}
      mobileDrawer={
        drawerOpen ? (
          <div
            role="dialog"
            aria-label="Mobile Navigation"
            className="mx-auto mt-2.5 flex max-w-[1260px] flex-col gap-2 rounded-[22px] border-[2.5px] border-[var(--ac-border)] bg-[var(--ac-surface)]/95 p-4 backdrop-blur-xl [box-shadow:var(--ac-shadow-card)] md:hidden"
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
        ) : null
      }
    />
  );
}
