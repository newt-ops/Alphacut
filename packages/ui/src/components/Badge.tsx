import { type HTMLAttributes } from "react";
import { cn } from "../utils/cn.js";

export type BadgeTone = "neutral" | "accent" | "success" | "warning" | "danger";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

const toneClasses: Record<BadgeTone, string> = {
  neutral:
    "bg-[var(--color-bg-subtle)] text-[var(--color-text-secondary)] border-[var(--color-border)]",
  accent:
    "bg-[var(--color-accent-secondary)] text-[var(--color-accent-secondary-text)] border-transparent",
  success: "bg-[var(--color-success-bg)] text-[var(--color-success)] border-transparent",
  warning: "bg-[var(--color-warning-bg)] text-[var(--color-warning)] border-transparent",
  danger: "bg-[var(--color-danger-bg)] text-[var(--color-danger)] border-transparent",
};

export function Badge({ className, tone = "neutral", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.04em]",
        toneClasses[tone],
        className,
      )}
      {...props}
    />
  );
}
