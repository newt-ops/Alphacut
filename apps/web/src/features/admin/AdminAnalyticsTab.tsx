"use client";

import type { AnalyticsOverview } from "@alphacut/types";
import { Badge, Card } from "@alphacut/ui";

export interface AnalyticsEventItem {
  id: string;
  type: string;
  userId?: string;
  proposalId?: string;
  projectId?: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export function AdminAnalyticsTab({
  overview,
  recentEvents,
}: {
  overview: AnalyticsOverview;
  recentEvents: AnalyticsEventItem[];
}) {
  const { funnel, editorWorkload } = overview;

  const funnelSteps = [
    { label: "Registered", value: funnel.registeredUsers },
    { label: "TG Linked", value: funnel.telegramLinkedUsers },
    { label: "Proposals Sent", value: funnel.proposalsSent },
    { label: "Accepted", value: funnel.proposalsAccepted },
    { label: "Rejected", value: funnel.proposalsRejected },
    { label: "Approved", value: funnel.projectsApproved },
    { label: "Paid & Closed", value: funnel.projectsPaidClosed },
  ];

  return (
    <div className="space-y-8">
      {/* Financial & Speed KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card variant="bento">
          <p className="font-mono-spec text-[11px] font-bold uppercase text-[var(--ac-ink-muted)]">
            Net Profit (USD)
          </p>
          <p className="mt-2 text-[28px] font-extrabold text-[var(--ac-accent)]">
            ${overview.netProfitUsd}
          </p>
          <p className="font-mono-spec mt-1 text-[11px] text-[var(--ac-ink-muted)]">
            Gross ${overview.grossRevenueUsd} • Exp ${overview.totalExpensesUsd}
          </p>
        </Card>
        <Card variant="bento">
          <p className="font-mono-spec text-[11px] font-bold uppercase text-[var(--ac-ink-muted)]">
            Avg Proposal Response
          </p>
          <p className="mt-2 text-[28px] font-extrabold">{overview.avgProposalResponseHours}h</p>
          <p className="font-mono-spec mt-1 text-[11px] text-[var(--ac-ink-muted)]">
            Sent → Accept/Reject
          </p>
        </Card>
        <Card variant="bento">
          <p className="font-mono-spec text-[11px] font-bold uppercase text-[var(--ac-ink-muted)]">
            Avg Edit Turnaround
          </p>
          <p className="mt-2 text-[28px] font-extrabold">{overview.avgEditTurnaroundHours}h</p>
          <p className="font-mono-spec mt-1 text-[11px] text-[var(--ac-ink-muted)]">
            Accepted → First Delivery
          </p>
        </Card>
        <Card variant="bento">
          <p className="font-mono-spec text-[11px] font-bold uppercase text-[var(--ac-ink-muted)]">
            Revision Rate
          </p>
          <p className="mt-2 text-[28px] font-extrabold">{overview.revisionRatePercent}%</p>
          <p className="font-mono-spec mt-1 text-[11px] text-[var(--ac-ink-muted)]">
            Projects requesting edits
          </p>
        </Card>
      </div>

      {/* Funnel Progress Grid */}
      <Card variant="bento">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-[18px] font-extrabold">Full-Funnel Progress</h2>
          <Badge tone="leaf">Live DB Metrics</Badge>
        </div>
        <div className="grid gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {funnelSteps.map((step) => (
            <div
              key={step.label}
              className="rounded-[12px] border border-[var(--ac-border-subtle)] bg-[var(--ac-surface-muted)] p-3 text-center"
            >
              <p className="font-mono-spec text-[10px] font-bold uppercase text-[var(--ac-ink-muted)]">
                {step.label}
              </p>
              <p className="mt-1 text-[22px] font-extrabold">{step.value}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Editor Split & Activity Feed */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card variant="bento" className="space-y-4">
          <h2 className="text-[18px] font-extrabold">Editor Workload Split</h2>
          <div className="grid grid-cols-3 gap-3">
            <Card variant="muted" padding="sm">
              <p className="font-mono-spec text-[11px] font-bold text-[var(--ac-accent)]">AYMEN</p>
              <p className="mt-1 text-[20px] font-extrabold">{editorWorkload.aymenActive} active</p>
              <p className="text-[12px] text-[var(--ac-ink-muted)]">
                {editorWorkload.aymenCompleted} completed
              </p>
            </Card>
            <Card variant="muted" padding="sm">
              <p className="font-mono-spec text-[11px] font-bold text-[var(--ac-accent)]">AMIR</p>
              <p className="mt-1 text-[20px] font-extrabold">{editorWorkload.amirActive} active</p>
              <p className="text-[12px] text-[var(--ac-ink-muted)]">
                {editorWorkload.amirCompleted} completed
              </p>
            </Card>
            <Card variant="muted" padding="sm">
              <p className="font-mono-spec text-[11px] font-bold text-[var(--ac-ink-muted)]">
                SHARED
              </p>
              <p className="mt-1 text-[20px] font-extrabold">{editorWorkload.sharedActive} active</p>
              <p className="text-[12px] text-[var(--ac-ink-muted)]">Joint cuts</p>
            </Card>
          </div>
        </Card>

        <Card variant="bento" className="space-y-3">
          <h2 className="text-[18px] font-extrabold">Recorded Progress Events</h2>
          {recentEvents.length === 0 ? (
            <p className="text-[13px] text-[var(--ac-ink-muted)]">No events recorded yet.</p>
          ) : (
            <ul className="max-h-60 space-y-2 overflow-y-auto pr-1">
              {recentEvents.map((ev) => (
                <li
                  key={ev.id}
                  className="flex items-center justify-between rounded-[10px] border border-[var(--ac-border-subtle)] px-3 py-2 text-[12px]"
                >
                  <span className="font-mono-spec font-bold">{ev.type}</span>
                  <span className="text-[var(--ac-ink-muted)]">
                    {new Date(ev.createdAt).toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
