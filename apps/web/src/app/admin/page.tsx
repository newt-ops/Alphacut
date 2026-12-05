import type { Metadata } from "next";
import { AdminErpView } from "@/features/admin/AdminErpView";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Admin ERP",
  path: "/admin",
  noIndex: true,
});

export default function AdminDashboardRoute() {
  return <AdminErpView />;
}
