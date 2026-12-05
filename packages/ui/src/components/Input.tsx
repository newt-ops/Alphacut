import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cn } from "../utils/cn.js";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, hint, id, ...props }, ref) => {
    const inputId = id ?? props.name;
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-[13px] font-semibold text-[var(--color-text-primary)]">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error)}
          className={cn(
            "h-11 w-full rounded-[12px] border bg-[var(--color-bg-card)] px-3.5 text-[15px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)] transition-colors focus:outline-none focus:border-[var(--color-accent-primary)]",
            error ? "border-[var(--color-danger)]" : "border-[var(--color-border)]",
            className,
          )}
          {...props}
        />
        {error ? (
          <p className="text-[12px] font-medium text-[var(--color-danger)]">{error}</p>
        ) : hint ? (
          <p className="text-[12px] text-[var(--color-text-secondary)]">{hint}</p>
        ) : null}
      </div>
    );
  },
);
Input.displayName = "Input";

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, hint, id, ...props }, ref) => {
    const inputId = id ?? props.name;
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-[13px] font-semibold text-[var(--color-text-primary)]">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error)}
          className={cn(
            "min-h-[96px] w-full rounded-[12px] border bg-[var(--color-bg-card)] px-3.5 py-2.5 text-[15px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)] transition-colors focus:outline-none focus:border-[var(--color-accent-primary)]",
            error ? "border-[var(--color-danger)]" : "border-[var(--color-border)]",
            className,
          )}
          {...props}
        />
        {error ? (
          <p className="text-[12px] font-medium text-[var(--color-danger)]">{error}</p>
        ) : hint ? (
          <p className="text-[12px] text-[var(--color-text-secondary)]">{hint}</p>
        ) : null}
      </div>
    );
  },
);
Textarea.displayName = "Textarea";
