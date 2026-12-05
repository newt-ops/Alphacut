import { forwardRef, type ButtonHTMLAttributes } from "react";
import { AppIcon, Loading03Icon } from "../icons/index.js";
import { cn } from "../utils/cn.js";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger" | "sky" | "leaf";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--ac-bronze-fill)] text-[#FAF0E4] border-2 border-[var(--ac-border)] [box-shadow:2px_2px_0px_var(--ac-border)] hover:-translate-y-[1px]",
  secondary:
    "bg-[var(--ac-surface-muted)] text-[var(--ac-ink)] border-2 border-[var(--ac-border)] hover:bg-[var(--ac-accent)] hover:text-[var(--ac-accent-contrast)]",
  outline:
    "bg-[var(--ac-surface)] text-[var(--ac-ink)] border-2 border-[var(--ac-border-subtle)] hover:border-[var(--ac-accent)]",
  ghost:
    "bg-transparent text-[var(--ac-ink)] border-2 border-transparent hover:bg-[var(--ac-surface-muted)]",
  danger:
    "bg-[var(--ac-danger)] text-white border-2 border-[var(--ac-border)] hover:opacity-92",
  sky: "bg-[var(--ac-sky)] text-[var(--ac-sky-ink)] border-2 border-[var(--ac-border)] font-bold hover:opacity-95",
  leaf: "bg-[var(--ac-leaf)] text-[var(--ac-leaf-ink)] border-2 border-[var(--ac-border)] font-bold hover:opacity-95",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-[13px] rounded-full",
  md: "h-11 px-5 text-[14px] rounded-[14px]",
  lg: "h-12 px-6 text-[15px] rounded-[16px]",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", loading = false, disabled, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          "inline-flex cursor-pointer select-none items-center justify-center gap-2 font-bold transition-all duration-150 active:translate-y-[1px] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-[var(--ac-accent)]",
          variantClasses[variant],
          sizeClasses[size],
          className,
        )}
        {...props}
      >
        {loading && <AppIcon icon={Loading03Icon} size={16} className="animate-spin" />}
        {children}
      </button>
    );
  },
);
Button.displayName = "Button";
