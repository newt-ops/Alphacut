import { cn } from "../utils/cn.js";

export interface AlphaCutMonogramProps {
  size?: "sm" | "md" | "lg";
  variant?: "filled" | "outline";
  className?: string;
}

const MONOGRAM_PATH =
  "M 36 18 L 52 18 L 60.5 33.5 L 50 43.5 L 44 33.5 L 32.5 58.5 C 46 54, 62 39, 70 18 L 85 18 C 81 36, 75 47, 69 55 L 84 75 L 70 75 L 60.5 62.5 C 49 70, 36 74, 24 75 L 16 61 Z M 43.5 37.5 L 36.2 53.2 L 48.8 47.2 Z";

const boxSizes = {
  sm: "h-7 w-7 rounded-[8px]",
  md: "h-9 w-9 rounded-[10px]",
  lg: "h-11 w-11 rounded-[12px]",
};

const iconSizes = {
  sm: "h-4 w-4",
  md: "h-5 w-5",
  lg: "h-6 w-6",
};

/** Proprietary AlphaCut blade-A monogram matching the master style guide. */
export function AlphaCutMonogram({
  size = "md",
  variant = "filled",
  className,
}: AlphaCutMonogramProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center border-2 transition-colors",
        boxSizes[size],
        variant === "filled"
          ? "border-[var(--ac-border)] bg-[var(--ac-ink)] text-[var(--ac-canvas)] [data-theme=dark]_&:bg-[var(--ac-accent)] [data-theme=dark]_&:text-[#121316]"
          : "border-[var(--ac-border)] bg-transparent text-[var(--ac-ink)]",
        className,
      )}
    >
      <svg viewBox="0 0 100 94" className={cn(iconSizes[size], "fill-current")}>
        <path fillRule="evenodd" d={MONOGRAM_PATH} />
      </svg>
    </span>
  );
}
