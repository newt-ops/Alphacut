import { type HTMLAttributes } from "react";
import { cn } from "../utils/cn.js";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padding?: "none" | "sm" | "md" | "lg";
}

const paddingClasses = {
  none: "p-0",
  sm: "p-4",
  md: "p-5",
  lg: "p-6",
};

export function Card({ className, padding = "md", ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-[18px] border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[var(--color-text-primary)]",
        paddingClasses[padding],
        className,
      )}
      {...props}
    />
  );
}
