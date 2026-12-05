import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return <AppShell showFooterCta={false}>{children}</AppShell>;
}
