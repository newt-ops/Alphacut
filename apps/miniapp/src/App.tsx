import type { ProjectRecord, ProposalRecord, UserPublic } from "@alphacut/types";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  CheckmarkCircle02Icon,
  DocumentValidationIcon,
  Film01Icon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useState } from "react";
import { TgSkeleton, TgToast } from "./components/TgPrimitives";
import { miniAppRequest } from "./lib/api";
import { getDeepLinkTarget, initTelegramMiniApp, triggerHaptic } from "./lib/telegram";
import { AccountView } from "./views/AccountView";
import { NotLinkedView } from "./views/NotLinkedView";
import { ProjectsView } from "./views/ProjectsView";
import { ProposalsView } from "./views/ProposalsView";

const TABS = [
  { key: "proposals", label: "Proposals", icon: DocumentValidationIcon },
  { key: "projects", label: "Projects", icon: Film01Icon },
  { key: "account", label: "Account", icon: UserIcon },
] as const;

type TabKey = (typeof TABS)[number]["key"];

export function App() {
  const queryClient = useQueryClient();
  const [inTelegram] = useState(() => initTelegramMiniApp());
  const [deepLink] = useState(() => getDeepLinkTarget());

  const [activeTab, setActiveTab] = useState<TabKey>(
    deepLink.projectId ? "projects" : "proposals",
  );
  const [selectedProposalId, setSelectedProposalId] = useState<string | null>(
    deepLink.proposalId ?? null,
  );
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(
    deepLink.projectId ?? null,
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const authQuery = useQuery({
    queryKey: ["tma", "me"],
    queryFn: async () => {
      const res = await miniAppRequest<{ user: UserPublic }>("/api/auth/me");
      return res.user;
    },
    retry: false,
  });

  const user = authQuery.data;

  const proposalsQuery = useQuery({
    queryKey: ["tma", "proposals"],
    queryFn: () => miniAppRequest<ProposalRecord[]>("/api/proposals"),
    enabled: Boolean(user),
  });

  const projectsQuery = useQuery({
    queryKey: ["tma", "projects"],
    queryFn: () => miniAppRequest<ProjectRecord[]>("/api/projects"),
    enabled: Boolean(user),
  });

  const refreshAll = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ["tma"] });
  }, [queryClient]);

  const pendingCount =
    (proposalsQuery.data ?? []).filter((p) => p.status === "sent").length;
  const activeTabIndex = TABS.findIndex((t) => t.key === activeTab);

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-between px-4 pb-24 pt-4">
      <TgToast message={toastMessage} />

      <main className="space-y-4">
        <header className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <HugeiconsIcon icon={Film01Icon} size={20} className="text-[var(--tg-link)]" />
            <h1 className="text-[18px] font-bold tracking-[-0.02em]">AlphaCut</h1>
          </div>
          <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--tg-hint)]">
            <HugeiconsIcon
              icon={CheckmarkCircle02Icon}
              size={14}
              className="text-[var(--tg-link)]"
            />
            {user ? "Connected" : inTelegram ? "Telegram" : "Preview"}
          </span>
        </header>

        {authQuery.isLoading ? (
          <div className="space-y-3">
            <TgSkeleton className="h-24" />
            <TgSkeleton className="h-44" />
          </div>
        ) : !user ? (
          <NotLinkedView inTelegram={inTelegram} onRetry={() => void authQuery.refetch()} />
        ) : activeTab === "proposals" ? (
          proposalsQuery.isLoading ? (
            <TgSkeleton className="h-48" />
          ) : (
            <ProposalsView
              proposals={proposalsQuery.data ?? []}
              selectedId={selectedProposalId}
              onSelect={setSelectedProposalId}
              onUpdated={refreshAll}
              onNotify={setToastMessage}
              inTelegram={inTelegram}
            />
          )
        ) : activeTab === "projects" ? (
          projectsQuery.isLoading ? (
            <TgSkeleton className="h-48" />
          ) : (
            <ProjectsView
              projects={projectsQuery.data ?? []}
              selectedId={selectedProjectId}
              onSelect={setSelectedProjectId}
              onUpdated={refreshAll}
              onNotify={setToastMessage}
              inTelegram={inTelegram}
            />
          )
        ) : (
          <AccountView user={user} />
        )}
      </main>

      {user && (
        <nav
          aria-label="Mini App navigation"
          className="fixed inset-x-0 bottom-0 border-t border-[var(--tg-separator)] bg-[var(--tg-section-bg)]/95 px-3 py-2 backdrop-blur-md"
        >
          <div className="relative mx-auto grid max-w-md grid-cols-3 gap-1">
            {/* Sliding Telegram-style indicator */}
            <div
              aria-hidden="true"
              style={{ transform: `translateX(${activeTabIndex * 100}%)` }}
              className="pointer-events-none absolute inset-y-0 left-0 w-1/3 rounded-[10px] bg-[var(--tg-button)]/12 transition-transform duration-200 ease-out"
            />

            {TABS.map((tab) => {
              const active = tab.key === activeTab;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    triggerHaptic("light");
                    setActiveTab(tab.key);
                    setSelectedProposalId(null);
                    setSelectedProjectId(null);
                  }}
                  className={`relative z-10 flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[10px] py-1.5 text-[11px] font-semibold transition-colors ${
                    active ? "text-[var(--tg-link)]" : "text-[var(--tg-hint)]"
                  }`}
                >
                  <div className="relative">
                    <HugeiconsIcon icon={tab.icon} size={19} />
                    {tab.key === "proposals" && pendingCount > 0 && (
                      <span className="absolute -right-2.5 -top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--tg-button)] px-1 text-[10px] font-bold text-[var(--tg-button-text)]">
                        {pendingCount}
                      </span>
                    )}
                  </div>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}

export default App;
