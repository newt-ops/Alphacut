import type { Metadata } from "next";
import { Badge, Card } from "@alphacut/ui";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Admin ERP",
  path: "/admin",
  noIndex: true,
});

export default function AdminDashboardPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <Badge tone="accent">Admin ERP</Badge>
      <h1 className="mt-3 text-[28px] font-extrabold tracking-[-0.02em]">
        AlphaCut Operations &amp; Analytics
      </h1>
      <p className="mt-1 text-[14px] text-[var(--color-text-secondary)]">
        Restricted to Aymen &amp; Amir (`super_admin`). Analytics, proposal builder, pipeline,
        manual ledger, and CMS live here.
      </p>
      <Card className="mt-6">
        <p className="text-[14px] text-[var(--color-text-secondary)]">
          Admin ERP &amp; Analytics workspace shell ready for Phase 6 implementation.
        </p>
      </Card>
    </main>
  );
}
