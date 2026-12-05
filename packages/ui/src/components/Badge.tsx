import { type HTMLAttributes } from "react";
import { cn } from "../utils/cn.js";

export type BadgeTone = "neutral" | "accent" | "success" | "warning" | "danger" | "sky" | "leaf";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

const toneClasses: Record<BadgeTone, string> = {
  neutral:
    "bg-[var(--ac-surface-muted)] text-[var(--ac-ink)] border-[var(--ac-border-subtle)]",
  accent:
    "bg-[var(--ac-accent)] text-[var(--ac-accent-contrast)] border-[var(--ac-border)]",
  success: "bg-[var(--color-success-bg)] text-[var(--color-success)] border-transparent",
  warning: "bg-[var(--color-warning-bg)] text-[var(--color-warning)] border-transparent",
  danger: "bg-[var(--color-danger-bg)] text-[var(--color-danger)] border-transparent",
  sky: "bg-[var(--ac-sky)] text-[var(--ac-sky-ink)] border-[var(--ac-border)]",
  leaf: "bg-[var(--ac-leaf)] text-[var(--ac-leaf-ink)] border-[var(--ac-border)]",
};

export function Badge({ className, tone = "neutral", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "font-mono-spec inline-flex items-center gap-1.5 rounded-full border-[1.5px] px-3 py-0.5 text-[11px] font-bold uppercase tracking-[0.04em]",
        toneClasses[tone],
        className,
      )}
      {...props}
    />
  );
}
