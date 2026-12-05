import { type ReactNode } from "react";
import { cn } from "../utils/cn.js";

export interface EditorialFooterShellProps {
  ctaSection?: ReactNode;
  brandSlot: ReactNode;
  linksSlot: ReactNode;
  className?: string;
}

/**
 * Reusable AlphaCut footer glass/bento card container used across marketing and workspace routes.
 */
export function EditorialFooterShell({
  ctaSection,
  brandSlot,
  linksSlot,
  className,
}: EditorialFooterShellProps) {
  return (
    <footer className={cn("mx-auto mt-14 w-full max-w-[1260px] px-4 pb-10 sm:px-6", className)}>
      <div className="rounded-[24px] border-[2.5px] border-[var(--ac-border)] bg-[var(--ac-surface)]/82 p-5 backdrop-blur-xl [box-shadow:var(--ac-shadow-card)] sm:p-7">
        {ctaSection && <div className="mb-6 border-b-[1.5px] border-dashed border-[var(--ac-border-subtle)] pb-6">{ctaSection}</div>}

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>{brandSlot}</div>
          <div className="flex flex-wrap items-center gap-4">{linksSlot}</div>
        </div>
      </div>
    </footer>
  );
}
