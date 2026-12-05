"use client";

import { useEffect, useState, type ReactNode } from "react";
import { cn } from "../utils/cn.js";

export interface GlassHeaderShellProps {
  /** Threshold in pixels after which the header smoothly minimizes into a compact glass pill. */
  collapseThreshold?: number;
  leftSlot: (collapsed: boolean) => ReactNode;
  centerSlot?: (collapsed: boolean) => ReactNode;
  rightSlot: (collapsed: boolean) => ReactNode;
  mobileDrawer?: ReactNode;
  className?: string;
}

/**
 * Reusable sticky glassmorphism header card that expands cleanly at the top of the page
 * and minimizes into a compact floating capsule when scrolling down (never disappearing).
 */
export function GlassHeaderShell({
  collapseThreshold = 28,
  leftSlot,
  centerSlot,
  rightSlot,
  mobileDrawer,
  className,
}: GlassHeaderShellProps) {
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setCollapsed(window.scrollY > collapseThreshold);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [collapseThreshold]);

  return (
    <header
      data-collapsed={collapsed ? "true" : "false"}
      className={cn(
        "sticky top-0 z-40 w-full px-3 transition-all duration-300 sm:px-6",
        collapsed ? "pt-2.5 pb-1" : "pt-4 pb-2",
        className,
      )}
    >
      <div
        style={{
          transition:
            "max-width 380ms var(--ac-spring), padding 320ms var(--ac-ease), border-radius 320ms var(--ac-ease), background-color 300ms ease",
        }}
        className={cn(
          "mx-auto flex items-center justify-between gap-3 border-[2px] border-[var(--ac-border)] backdrop-blur-xl",
          collapsed
            ? "max-w-[840px] rounded-full bg-[var(--ac-surface)]/80 px-3.5 py-1.5 [box-shadow:3px_3px_0px_var(--ac-border)]"
            : "max-w-[1260px] rounded-[24px] bg-[var(--ac-surface)]/68 px-4 py-3 [box-shadow:var(--ac-shadow-card)] sm:px-6",
        )}
      >
        <div className="shrink-0">{leftSlot(collapsed)}</div>
        {centerSlot && <div className="hidden md:flex">{centerSlot(collapsed)}</div>}
        <div className="shrink-0">{rightSlot(collapsed)}</div>
      </div>

      {mobileDrawer}
    </header>
  );
}
