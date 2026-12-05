"use client";

import type {
  AnalyticsOverview,
  PortfolioItem,
  ProjectRecord,
  ProposalRecord,
} from "@alphacut/types";
import { Badge, Button, Card, ErrorState, Skeleton } from "@alphacut/ui";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { apiRequest } from "@/lib/api";
import { useCurrentUser } from "@/lib/auth";
import { AdminAnalyticsTab, type AnalyticsEventItem } from "./AdminAnalyticsTab";
import { AdminCmsTab, type AdminReviewRow } from "./AdminCmsTab";
import { AdminLedgerTab, type LedgerData } from "./AdminLedgerTab";
import { AdminPipelineTab } from "./AdminPipelineTab";
import { AdminProposalsTab, type AdminClientRow } from "./AdminProposalsTab";

const ADMIN_TABS = ["analytics", "proposals", "pipeline", "ledger", "cms"] as const;
type AdminTab = (typeof ADMIN_TABS)[number];

export function AdminErpView() {
  const queryClient = useQueryClient();
  const { data: user, isLoading: userLoading } = useCurrentUser();
  const [tab, setTab] = useState<AdminTab>("analytics");

  const isAdmin = user?.role === "super_admin";

  const analyticsQuery = useQuery({
    queryKey: ["admin", "analytics"],
    queryFn: () =>
      apiRequest<{ overview: AnalyticsOverview; recentEvents: AnalyticsEventItem[] }>(
        "/api/admin/analytics",
      ),
    enabled: isAdmin,
  });

  const clientsQuery = useQuery({
    queryKey: ["admin", "clients"],
    queryFn: () => apiRequest<AdminClientRow[]>("/api/admin/clients"),
    enabled: isAdmin,
  });

  const proposalsQuery = useQuery({
    queryKey: ["admin", "proposals"],
    queryFn: () => apiRequest<ProposalRecord[]>("/api/proposals"),
    enabled: isAdmin,
  });

  const projectsQuery = useQuery({
    queryKey: ["admin", "projects"],
    queryFn: () => apiRequest<ProjectRecord[]>("/api/projects"),
    enabled: isAdmin,
  });

  const ledgerQuery = useQuery({
    queryKey: ["admin", "ledger"],
    queryFn: () => apiRequest<LedgerData>("/api/admin/ledger"),
    enabled: isAdmin,
  });

  const reviewsQuery = useQuery({
    queryKey: ["admin", "reviews"],
    queryFn: () => apiRequest<AdminReviewRow[]>("/api/admin/reviews"),
    enabled: isAdmin,
  });

  const portfolioQuery = useQuery({
    queryKey: ["public", "portfolio", "admin"],
    queryFn: () => apiRequest<PortfolioItem[]>("/api/public/portfolio"),
    enabled: isAdmin,
  });

  const refreshAll = async () => {
    await queryClient.invalidateQueries({ queryKey: ["admin"] });
    await queryClient.invalidateQueries({ queryKey: ["public", "portfolio"] });
  };

  if (userLoading) {
    return (
      <>
        <SiteHeader />
        <main className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
          <Skeleton className="h-24 rounded-[18px]" />
          <Skeleton className="h-80 rounded-[18px]" />
        </main>
      </>
    );
  }

  if (!isAdmin) {
    return (
      <>
        <SiteHeader />
        <main className="mx-auto max-w-xl px-4 py-16">
          <ErrorState
            title="Restricted to AlphaCut Co-Founders"
            description="Only whitelisted super_admin accounts (Aymen & Amir) can access the internal ERP and Analytics Dashboard."
            action={
              <Link href={user ? "/portal" : "/login"}>
                <Button size="sm">{user ? "Go to Client Portal" : "Sign In"}</Button>
              </Link>
            }
          />
        </main>
      </>
    );
  }

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Badge tone="accent">super_admin • {user.name}</Badge>
            <h1 className="font-doodle mt-2 text-[32px] leading-none">
              AlphaCut ERP &amp; Analytics
            </h1>
          </div>

          <Card padding="sm" className="flex flex-wrap gap-1.5">
            {ADMIN_TABS.map((key) => (
              <Button
                key={key}
                size="sm"
                variant={tab === key ? "primary" : "ghost"}
                onClick={() => setTab(key)}
                className="capitalize"
              >
                {key === "cms" ? "Clients & CMS" : key}
              </Button>
            ))}
          </Card>
        </div>

        {tab === "analytics" && analyticsQuery.data && (
          <AdminAnalyticsTab
            overview={analyticsQuery.data.overview}
            recentEvents={analyticsQuery.data.recentEvents}
          />
        )}

        {tab === "proposals" && (
          <AdminProposalsTab
            clients={clientsQuery.data ?? []}
            proposals={proposalsQuery.data ?? []}
            onRefresh={refreshAll}
          />
        )}

        {tab === "pipeline" && (
          <AdminPipelineTab projects={projectsQuery.data ?? []} onRefresh={refreshAll} />
        )}

        {tab === "ledger" && ledgerQuery.data && (
          <AdminLedgerTab ledger={ledgerQuery.data} onRefresh={refreshAll} />
        )}

        {tab === "cms" && (
          <AdminCmsTab
            clients={clientsQuery.data ?? []}
            reviews={reviewsQuery.data ?? []}
            portfolio={portfolioQuery.data ?? []}
            onRefresh={refreshAll}
          />
        )}
      </main>
    </>
  );
}
