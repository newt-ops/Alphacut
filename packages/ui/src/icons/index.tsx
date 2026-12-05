import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
  Alert02Icon,
  AlertCircleIcon,
  AnalyticsUpIcon,
  ArrowRight01Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  ColorPickerIcon,
  Copy01Icon,
  DashboardSquare01Icon,
  Delete02Icon,
  Film02Icon,
  InformationCircleIcon,
  KeyframesMultipleIcon,
  Layers01Icon,
  Link01Icon,
  Loading03Icon,
  Logout01Icon,
  Moon02Icon,
  PlayIcon,
  PlusSignIcon,
  Scissor01Icon,
  SparklesIcon,
  StarIcon,
  Sun03Icon,
  TelegramIcon,
  Upload01Icon,
  UserIcon,
  Video02Icon,
  VolumeHighIcon,
} from "@hugeicons/core-free-icons";

export type { IconSvgElement };

export interface AppIconProps {
  icon: IconSvgElement;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

/** Shared HugeIcons wrapper enforcing consistent stroke and sizing across web surfaces. */
export function AppIcon({ icon, size = 18, strokeWidth = 1.9, className }: AppIconProps) {
  return <HugeiconsIcon icon={icon} size={size} strokeWidth={strokeWidth} className={className} />;
}

export {
  Alert02Icon,
  AlertCircleIcon,
  AnalyticsUpIcon,
  ArrowRight01Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  ColorPickerIcon,
  Copy01Icon,
  DashboardSquare01Icon,
  Delete02Icon,
  Film02Icon,
  HugeiconsIcon,
  InformationCircleIcon,
  KeyframesMultipleIcon,
  Layers01Icon,
  Link01Icon,
  Loading03Icon,
  Logout01Icon,
  Moon02Icon,
  PlayIcon,
  PlusSignIcon,
  Scissor01Icon,
  SparklesIcon,
  StarIcon,
  Sun03Icon,
  TelegramIcon,
  Upload01Icon,
  UserIcon,
  Video02Icon,
  VolumeHighIcon,
};
