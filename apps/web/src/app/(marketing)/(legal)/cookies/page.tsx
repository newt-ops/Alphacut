import type { Metadata } from "next";
import { LegalDocumentView } from "@/features/legal/LegalDocumentView";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Cookie Policy",
  description: "Details on essential session and CSRF cookies used by AlphaCut.",
  path: "/cookies",
});

export default function CookiesRoute() {
  return <LegalDocumentView docKey="cookies" />;
}
