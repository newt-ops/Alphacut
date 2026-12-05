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
    <div className="mx-auto flex min-h-[calc(100vh-220px)] max-w-md items-center px-4 py-10">
      <RegisterView />
    </div>
  );
}
