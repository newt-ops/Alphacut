"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AppToaster } from "@alphacut/ui";
import { useState, type ReactNode } from "react";
import { SpotlightGridBackground } from "@/components/layout/SpotlightGridBackground";
import { ThemeProvider } from "./ThemeProvider";

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: false,
          },
        },
      }),
  );

  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <SpotlightGridBackground />
        <div className="relative z-10 min-h-screen">{children}</div>
        <AppToaster />
      </QueryClientProvider>
    </ThemeProvider>
  );
}
