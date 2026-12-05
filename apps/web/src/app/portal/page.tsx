import type { Metadata } from "next";
import { ClientPortalView } from "@/features/portal/ClientPortalView";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Client Portal",
  path: "/portal",
  noIndex: true,
});

export default function ClientPortalRoute() {
  return <ClientPortalView />;
}
