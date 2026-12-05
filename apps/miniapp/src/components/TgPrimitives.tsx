import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, Loading03Icon } from "@hugeicons/core-free-icons";
import { useEffect, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode } from "react";

export function TgSection({
  title,
  children,
}: {
  title?: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-1.5">
      {title && (
        <h2 className="px-3 text-[12px] font-semibold uppercase tracking-[0.04em] text-[var(--tg-section-header)]">
          {title}
        </h2>
      )}
      <div className="overflow-hidden rounded-[14px] border border-[var(--tg-separator)] bg-[var(--tg-section-bg)]">
        {children}
      </div>
    </section>
  );
}

export function TgCard({
  children,
  className = "",
  ...props
}: HTMLAttributes<HTMLDivElement> & { children: ReactNode }) {
  return (
    <div
      className={`rounded-[14px] border border-[var(--tg-separator)] bg-[var(--tg-section-bg)] p-4 text-[var(--tg-text)] transition-colors ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function TgButton({
  children,
  variant = "primary",
  loading = false,
  disabled,
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "destructive";
  loading?: boolean;
}) {
  const styles = {
    primary: "bg-[var(--tg-button)] text-[var(--tg-button-text)]",
    secondary:
      "bg-[var(--tg-secondary-bg)] text-[var(--tg-text)] border border-[var(--tg-separator)]",
    destructive: "bg-[var(--tg-destructive)] text-white",
  }[variant];

  return (
    <button
      disabled={disabled || loading}
      className={`inline-flex h-11 w-full cursor-pointer select-none items-center justify-center gap-2 rounded-[12px] px-4 text-[15px] font-semibold transition-transform duration-150 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 ${styles} ${className}`}
      {...props}
    >
      {loading && <HugeiconsIcon icon={Loading03Icon} size={17} className="animate-spin" />}
      {children}
    </button>
  );
}

export function TgBadge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "accent" | "success" | "destructive";
}) {
  const toneClass = {
    neutral: "bg-[var(--tg-secondary-bg)] text-[var(--tg-hint)]",
    accent: "bg-[var(--tg-button)]/15 text-[var(--tg-accent-text)]",
    success: "bg-emerald-500/15 text-emerald-500",
    destructive: "bg-[var(--tg-destructive)]/15 text-[var(--tg-destructive)]",
  }[tone];

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.03em] ${toneClass}`}
    >
      {children}
    </span>
  );
}

export function TgSkeleton({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-[14px] bg-[var(--tg-section-bg)] opacity-70 ${className}`}
    />
  );
}

export function TgSheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[1px] sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="tg-sheet-enter w-full max-w-md rounded-t-[20px] border-t border-[var(--tg-separator)] bg-[var(--tg-bg)] p-5 pb-7 text-[var(--tg-text)] sm:rounded-[20px] sm:border"
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h3 className="text-[17px] font-bold">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[var(--tg-secondary-bg)] text-[var(--tg-hint)]"
          >
            <HugeiconsIcon icon={Cancel01Icon} size={16} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function TgToast({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed left-1/2 top-4 z-50 -translate-x-1/2 whitespace-nowrap rounded-full bg-[var(--tg-text)] px-4 py-2 text-[13px] font-semibold text-[var(--tg-bg)]"
    >
      {message}
    </div>
  );
}
