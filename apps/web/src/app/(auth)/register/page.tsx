import type { Metadata } from "next";
import { RegisterView } from "@/features/auth/RegisterView";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Register",
  path: "/register",
  noIndex: true,
});

export default function RegisterRoute() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center px-4 py-12">
      <RegisterView />
    </main>
  );
}
