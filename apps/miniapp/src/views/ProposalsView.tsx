import {
  EDITING_STYLE_LABELS,
  VIDEO_FORMAT_LABELS,
  type ProposalRecord,
} from "@alphacut/types";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
} from "@hugeicons/core-free-icons";
import { useCallback, useState, type FormEvent } from "react";
import { TgBadge, TgButton, TgCard, TgSection, TgSheet } from "../components/TgPrimitives";
import { MINIAPP_CONFIG, MiniAppApiError, miniAppRequest } from "../lib/api";
import {
  openTelegramChat,
  triggerHaptic,
  useTelegramBackButton,
  useTelegramMainButton,
} from "../lib/telegram";

export function ProposalsView({
  proposals,
  selectedId,
  onSelect,
  onUpdated,
  onNotify,
  inTelegram,
}: {
  proposals: ProposalRecord[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onUpdated: () => Promise<void>;
  onNotify: (msg: string) => void;
  inTelegram: boolean;
}) {
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [busy, setBusy] = useState(false);

  const selected = proposals.find((p) => p.id === selectedId) ?? null;

  const handleBack = useCallback(() => {
    triggerHaptic("light");
    setRejectOpen(false);
    onSelect(null);
  }, [onSelect]);

  useTelegramBackButton(Boolean(selected), handleBack);

  const handleAccept = useCallback(async () => {
    if (!selected || busy) return;
    setBusy(true);
    try {
      await miniAppRequest(`/api/proposals/${selected.id}/accept`, { method: "POST" });
      triggerHaptic("success");
      onNotify("Proposal accepted! Editing started.");
      onSelect(null);
      await onUpdated();
    } catch (err) {
      triggerHaptic("error");
      onNotify(err instanceof MiniAppApiError ? err.message : "Could not accept proposal");
    } finally {
      setBusy(false);
    }
  }, [selected, busy, onNotify, onSelect, onUpdated]);

  useTelegramMainButton({
    visible: Boolean(selected && selected.status === "sent" && !rejectOpen),
    text: `Accept Proposal (${selected?.price ?? ""} ${selected?.currency ?? ""})`,
    loading: busy,
    onClick: () => void handleAccept(),
  });

  const handleRejectSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setBusy(true);
    try {
      await miniAppRequest(`/api/proposals/${selected.id}/reject`, {
        method: "POST",
        body: JSON.stringify(rejectReason.trim() ? { reason: rejectReason.trim() } : {}),
      });
      triggerHaptic("medium");
      onNotify("Proposal declined. Founders notified.");
      setRejectOpen(false);
      setRejectReason("");
      onSelect(null);
      await onUpdated();
    } catch (err) {
      triggerHaptic("error");
      onNotify(err instanceof MiniAppApiError ? err.message : "Could not decline proposal");
    } finally {
      setBusy(false);
    }
  };

  if (selected) {
    return (
      <div className="tg-enter space-y-4">
        {!inTelegram && (
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex cursor-pointer items-center gap-1.5 text-[14px] font-semibold text-[var(--tg-link)]"
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} size={16} />
            Back to Proposals
          </button>
        )}

        <TgCard className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <TgBadge
              tone={
                selected.status === "accepted"
                  ? "success"
                  : selected.status === "rejected"
                    ? "destructive"
                    : "accent"
              }
            >
              {selected.status} • v{selected.version}
            </TgBadge>
            <span className="text-[16px] font-bold text-[var(--tg-accent-text)]">
              {selected.price} {selected.currency}
            </span>
          </div>

          <h2 className="text-[19px] font-bold leading-snug">{selected.title}</h2>
          <p className="text-[14px] leading-relaxed text-[var(--tg-subtitle)]">
            {selected.description}
          </p>
        </TgCard>

        <TgSection title="Deal Scope">
          <div className="divide-y divide-[var(--tg-separator)] text-[14px]">
            <div className="flex justify-between px-4 py-3">
              <span className="text-[var(--tg-hint)]">Format</span>
              <span className="font-semibold">{VIDEO_FORMAT_LABELS[selected.format]}</span>
            </div>
            <div className="flex justify-between px-4 py-3">
              <span className="text-[var(--tg-hint)]">Style</span>
              <span className="font-semibold">{EDITING_STYLE_LABELS[selected.style]}</span>
            </div>
            <div className="flex justify-between px-4 py-3">
              <span className="text-[var(--tg-hint)]">Included Revisions</span>
              <span className="font-semibold">{selected.revisionsAllowed}</span>
            </div>
            <div className="flex justify-between px-4 py-3">
              <span className="text-[var(--tg-hint)]">Deadline</span>
              <span className="font-semibold">
                {new Date(selected.deadline).toLocaleDateString()}
              </span>
            </div>
          </div>
        </TgSection>

        {selected.status === "sent" && (
          <div className="space-y-2.5 pt-1">
            {!inTelegram && (
              <TgButton loading={busy} onClick={() => void handleAccept()}>
                <HugeiconsIcon icon={CheckmarkCircle02Icon} size={17} />
                Accept Proposal
              </TgButton>
            )}
            <TgButton
              variant="destructive"
              disabled={busy}
              onClick={() => {
                triggerHaptic("light");
                setRejectOpen(true);
              }}
            >
              <HugeiconsIcon icon={Cancel01Icon} size={17} />
              Reject Proposal
            </TgButton>
          </div>
        )}

        <TgSheet
          open={rejectOpen}
          onClose={() => setRejectOpen(false)}
          title="Decline Proposal"
        >
          <form onSubmit={handleRejectSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[13px] font-semibold text-[var(--tg-hint)]">
                Optional Reason (Sent to Aymen &amp; Amir)
              </label>
              <textarea
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="e.g., Need a quicker turnaround or revised price..."
                className="w-full rounded-[12px] border border-[var(--tg-separator)] bg-[var(--tg-secondary-bg)] p-3 text-[14px] text-[var(--tg-text)] focus:outline-none"
              />
            </div>
            <TgButton type="submit" variant="destructive" loading={busy}>
              Confirm Reject
            </TgButton>
          </form>
        </TgSheet>
      </div>
    );
  }

  const pending = proposals.filter((p) => p.status === "sent");
  const archive = proposals.filter((p) => p.status !== "sent");

  if (proposals.length === 0) {
    return (
      <TgCard className="space-y-3 text-center">
        <p className="text-[16px] font-bold">No proposals yet</p>
        <p className="text-[13px] text-[var(--tg-subtitle)]">
          Chat with Aymen &amp; Amir in DM to agree on your video project. Once created, your
          proposal appears right here.
        </p>
        <TgButton
          onClick={() => {
            triggerHaptic("light");
            openTelegramChat(`https://t.me/${MINIAPP_CONFIG.dmHandle}`);
          }}
        >
          Message @{MINIAPP_CONFIG.dmHandle}
        </TgButton>
      </TgCard>
    );
  }

  return (
    <div className="tg-enter space-y-5">
      {pending.length > 0 && (
        <TgSection title="Pending Your Decision">
          <div className="divide-y divide-[var(--tg-separator)]">
            {pending.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  triggerHaptic("light");
                  onSelect(p.id);
                }}
                className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors active:bg-[var(--tg-secondary-bg)]"
              >
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-semibold">{p.title}</p>
                  <p className="mt-0.5 text-[12px] text-[var(--tg-hint)]">
                    {p.price} {p.currency} • {p.revisionsAllowed} revisions
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <TgBadge tone="accent">Review</TgBadge>
                  <HugeiconsIcon icon={ArrowRight01Icon} size={16} className="text-[var(--tg-hint)]" />
                </div>
              </button>
            ))}
          </div>
        </TgSection>
      )}

      {archive.length > 0 && (
        <TgSection title="History">
          <div className="divide-y divide-[var(--tg-separator)]">
            {archive.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  triggerHaptic("light");
                  onSelect(p.id);
                }}
                className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left active:bg-[var(--tg-secondary-bg)]"
              >
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-semibold">{p.title}</p>
                  <p className="mt-0.5 text-[12px] text-[var(--tg-hint)]">
                    {p.price} {p.currency}
                  </p>
                </div>
                <TgBadge
                  tone={
                    p.status === "accepted"
                      ? "success"
                      : p.status === "rejected"
                        ? "destructive"
                        : "neutral"
                  }
                >
                  {p.status}
                </TgBadge>
              </button>
            ))}
          </div>
        </TgSection>
      )}
    </div>
  );
}
