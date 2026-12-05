import type { Metadata } from "next";
import { LoginView } from "@/features/auth/LoginView";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Sign In",
  path: "/login",
  noIndex: true,
});

export default function LoginRoute() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center px-4 py-12">
      <LoginView />
    </main>
  );
}
