"use client";

import { Toaster, toast as sonnerToast } from "sonner";
import {
  Alert02Icon,
  AlertCircleIcon,
  AppIcon,
  CheckmarkCircle02Icon,
  InformationCircleIcon,
} from "../icons/index.js";

export function AppToaster() {
  return (
    <Toaster
      position="bottom-right"
      toastOptions={{
        style: {
          background: "var(--color-bg-card)",
          color: "var(--color-text-primary)",
          border: "1px solid var(--color-border)",
          borderRadius: "14px",
          boxShadow: "none",
        },
      }}
    />
  );
}

export const toast = {
  success: (message: string, description?: string) =>
    sonnerToast.success(message, {
      description,
      icon: <AppIcon icon={CheckmarkCircle02Icon} size={18} className="text-[var(--color-success)]" />,
    }),
  error: (message: string, description?: string) =>
    sonnerToast.error(message, {
      description,
      icon: <AppIcon icon={AlertCircleIcon} size={18} className="text-[var(--color-danger)]" />,
    }),
  warning: (message: string, description?: string) =>
    sonnerToast.warning(message, {
      description,
      icon: <AppIcon icon={Alert02Icon} size={18} className="text-[var(--color-warning)]" />,
    }),
  info: (message: string, description?: string) =>
    sonnerToast.info(message, {
      description,
      icon: (
        <AppIcon icon={InformationCircleIcon} size={18} className="text-[var(--color-accent-primary)]" />
      ),
    }),
};
