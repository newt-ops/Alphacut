import { forwardRef, type ButtonHTMLAttributes } from "react";
import { AppIcon, Loading03Icon } from "../icons/index.js";
import { cn } from "../utils/cn.js";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--color-accent-primary)] text-[var(--color-accent-primary-text)] border border-transparent hover:opacity-92",
  secondary:
    "bg-[var(--color-accent-secondary)] text-[var(--color-accent-secondary-text)] border border-transparent hover:opacity-90",
  outline:
    "bg-[var(--color-bg-card)] text-[var(--color-text-primary)] border border-[var(--color-border)] hover:bg-[var(--color-bg-subtle)]",
  ghost:
    "bg-transparent text-[var(--color-text-primary)] border border-transparent hover:bg-[var(--color-bg-subtle)]",
  danger:
    "bg-[var(--color-danger)] text-white border border-transparent hover:opacity-90",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-[13px] rounded-[12px]",
  md: "h-11 px-5 text-[15px] rounded-[14px]",
  lg: "h-12 px-6 text-[15px] rounded-[16px]",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", loading = false, disabled, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          "inline-flex items-center justify-center gap-2 font-semibold transition-transform duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent-primary)] cursor-pointer select-none",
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
