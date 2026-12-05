import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from "react";

export function TgCard({
  children,
  className = "",
  ...props
}: HTMLAttributes<HTMLDivElement> & { children: ReactNode }) {
  return (
    <div
      className={`rounded-[16px] border border-[var(--tg-separator)] bg-[var(--tg-section-bg)] p-4 text-[var(--tg-text)] transition-colors ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function TgButton({
  children,
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "destructive";
}) {
  const styles = {
    primary: "bg-[var(--tg-button)] text-[var(--tg-button-text)]",
    secondary: "bg-[var(--tg-secondary-bg)] text-[var(--tg-text)] border border-[var(--tg-separator)]",
    destructive: "bg-[var(--tg-destructive)] text-white",
  }[variant];

  return (
    <button
      className={`inline-flex h-11 w-full items-center justify-center gap-2 rounded-[12px] px-4 text-[15px] font-semibold transition-transform duration-150 active:scale-[0.97] disabled:opacity-50 cursor-pointer ${styles} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
