import type { Metadata } from "next";
import { LegalDocumentView } from "@/features/legal/LegalDocumentView";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Disclaimer",
  description: "Portfolio performance and third-party platform disclaimers for AlphaCut.",
  path: "/disclaimer",
});

export default function DisclaimerRoute() {
  return <LegalDocumentView docKey="disclaimer" />;
}
