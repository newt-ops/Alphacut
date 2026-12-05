import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
  Alert02Icon,
  AlertCircleIcon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  InformationCircleIcon,
  Loading03Icon,
} from "@hugeicons/core-free-icons";

export type { IconSvgElement };

export interface AppIconProps {
  icon: IconSvgElement;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

/** Shared HugeIcons wrapper enforcing consistent stroke and sizing across web surfaces. */
export function AppIcon({ icon, size = 18, strokeWidth = 1.8, className }: AppIconProps) {
  return <HugeiconsIcon icon={icon} size={size} strokeWidth={strokeWidth} className={className} />;
}

export {
  Alert02Icon,
  AlertCircleIcon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  HugeiconsIcon,
  InformationCircleIcon,
  Loading03Icon,
};
