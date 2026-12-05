import { type HTMLAttributes } from "react";
import { cn } from "../utils/cn.js";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padding?: "none" | "sm" | "md" | "lg";
  variant?: "default" | "bento" | "muted";
}

const paddingClasses = {
  none: "p-0",
  sm: "p-4",
  md: "p-5",
  lg: "p-6",
};

const variantClasses = {
  default:
    "rounded-[18px] border-2 border-[var(--ac-border-subtle)] bg-[var(--ac-surface)] text-[var(--ac-ink)]",
  bento:
    "rounded-[18px] border-[3px] border-[var(--ac-border)] bg-[var(--ac-surface)] text-[var(--ac-ink)] [box-shadow:var(--ac-shadow-card)]",
  muted:
    "rounded-[16px] border-[1.5px] border-[var(--ac-border-subtle)] bg-[var(--ac-surface-muted)] text-[var(--ac-ink)]",
};

export function Card({ className, padding = "md", variant = "default", ...props }: CardProps) {
  return (
    <div
      className={cn(variantClasses[variant], paddingClasses[padding], className)}
      {...props}
    />
  );
}

export interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  numeral?: string;
  subtitle?: string;
  className?: string;
}

/** Editorial sheet header with watermark numeral and two-tone 25% bronze accent rule. */
export function SectionHeader({
  eyebrow,
  title,
  numeral,
  subtitle,
  className,
}: SectionHeaderProps) {
  return (
    <div className={cn("relative", className)}>
      <div className="flex flex-wrap items-end justify-between gap-4 pb-2">
        <div>
          <p className="font-mono-spec text-[12px] font-bold uppercase tracking-[0.06em] text-[var(--ac-accent)]">
            {eyebrow}
          </p>
          <h2 className="font-doodle mt-1 text-[28px] leading-[1.08] text-[var(--ac-ink)] sm:text-[36px]">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-2 max-w-2xl text-[15px] text-[var(--ac-ink-muted)]">{subtitle}</p>
          )}
        </div>
        {numeral && (
          <span
            aria-hidden="true"
            className="pointer-events-none select-none text-[54px] font-extrabold leading-none tracking-[-0.04em] text-[var(--ac-watermark)] sm:text-[68px]"
          >
            {numeral}
          </span>
        )}
      </div>
      <div className="ac-two-tone-rule mt-1" />
    </div>
  );
}
