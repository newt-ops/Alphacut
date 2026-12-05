import type { Metadata } from "next";
import { LegalDocumentView } from "@/features/legal/LegalDocumentView";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Terms of Service",
  description: "AlphaCut scope, revision rules, delivery, and manual settlement terms.",
  path: "/terms",
});

export default function TermsRoute() {
  return <LegalDocumentView docKey="terms" />;
}
