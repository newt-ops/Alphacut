import type { ReactNode } from "react";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

export function AppShell({
  children,
  showFooterCta = true,
}: {
  children: ReactNode;
  showFooterCta?: boolean;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter showCtaBanner={showFooterCta} />
    </div>
  );
}
