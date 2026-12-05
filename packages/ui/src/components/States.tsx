import { type HTMLAttributes, type ReactNode } from "react";
import { AlertCircleIcon, AppIcon, InformationCircleIcon } from "../icons/index.js";
import { cn } from "../utils/cn.js";

export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse rounded-[12px] bg-[var(--color-bg-subtle)]", className)}
      {...props}
    />
  );
}

export interface StateCardProps {
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ title, description, action, className }: StateCardProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-[18px] border border-dashed border-[var(--color-border)] bg-[var(--color-bg-card)] px-6 py-10 text-center",
        className,
      )}
    >
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[var(--color-bg-subtle)] text-[var(--color-text-secondary)]">
        <AppIcon icon={InformationCircleIcon} size={20} />
      </div>
      <h3 className="text-[17px] font-semibold tracking-[-0.015em] text-[var(--color-text-primary)]">
        {title}
      </h3>
      <p className="mt-1 max-w-md text-[13px] text-[var(--color-text-secondary)]">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({ title, description, action, className }: StateCardProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center rounded-[18px] border border-[var(--color-danger)]/30 bg-[var(--color-danger-bg)] px-6 py-10 text-center",
        className,
      )}
    >
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[var(--color-bg-card)] text-[var(--color-danger)]">
        <AppIcon icon={AlertCircleIcon} size={20} />
      </div>
      <h3 className="text-[17px] font-semibold tracking-[-0.015em] text-[var(--color-text-primary)]">
        {title}
      </h3>
      <p className="mt-1 max-w-md text-[13px] text-[var(--color-text-secondary)]">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
