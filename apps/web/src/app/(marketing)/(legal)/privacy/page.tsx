import type { Metadata } from "next";
import { LegalDocumentView } from "@/features/legal/LegalDocumentView";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Privacy Policy",
  description: "How AlphaCut collects, stores, and protects account and project data.",
  path: "/privacy",
});

export default function PrivacyRoute() {
  return <LegalDocumentView docKey="privacy" />;
}
