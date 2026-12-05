import {
  EDITING_STYLE_LABELS,
  type ProjectRecord,
} from "@alphacut/types";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  CheckmarkCircle02Icon,
  Link01Icon,
  StarIcon,
} from "@hugeicons/core-free-icons";
import { useCallback, useState, type FormEvent } from "react";
import { TgBadge, TgButton, TgCard, TgSection, TgSheet } from "../components/TgPrimitives";
import { MiniAppApiError, miniAppRequest } from "../lib/api";
import { openExternalUrl, triggerHaptic, useTelegramBackButton } from "../lib/telegram";

export function ProjectsView({
  projects,
  selectedId,
  onSelect,
  onUpdated,
  onNotify,
  inTelegram,
}: {
  projects: ProjectRecord[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onUpdated: () => Promise<void>;
  onNotify: (msg: string) => void;
  inTelegram: boolean;
}) {
  const [revisionOpen, setRevisionOpen] = useState(false);
  const [revisionNotes, setRevisionNotes] = useState("");
  const [approveOpen, setApproveOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);

  const selected = projects.find((p) => p.id === selectedId) ?? null;

  const handleBack = useCallback(() => {
    triggerHaptic("light");
    setRevisionOpen(false);
    setApproveOpen(false);
    onSelect(null);
  }, [onSelect]);

  useTelegramBackButton(Boolean(selected), handleBack);

  const handleRevisionSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setBusy(true);
    try {
      await miniAppRequest(`/api/projects/${selected.id}/revisions`, {
        method: "POST",
        body: JSON.stringify({ notes: revisionNotes.trim() }),
      });
      triggerHaptic("success");
      onNotify("Revision request sent to your editor.");
      setRevisionOpen(false);
      setRevisionNotes("");
      await onUpdated();
    } catch (err) {
      triggerHaptic("error");
      onNotify(err instanceof MiniAppApiError ? err.message : "Failed to submit revision");
    } finally {
      setBusy(false);
    }
  };

  const handleApproveSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setBusy(true);
    try {
      await miniAppRequest(`/api/projects/${selected.id}/approve`, {
        method: "POST",
        body: JSON.stringify({
          rating,
          ...(comment.trim() ? { comment: comment.trim() } : {}),
        }),
      });
      triggerHaptic("success");
      onNotify("Final cut approved! Thank you.");
      setApproveOpen(false);
      setComment("");
      setRating(5);
      await onUpdated();
    } catch (err) {
      triggerHaptic("error");
      onNotify(err instanceof MiniAppApiError ? err.message : "Approval failed");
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
            Back to Projects
          </button>
        )}

        <TgCard className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <TgBadge
              tone={
                selected.status === "paid_closed" || selected.status === "approved"
                  ? "success"
                  : selected.status === "in_review"
                    ? "accent"
                    : "neutral"
              }
            >
              {selected.status.replace("_", " ")}
            </TgBadge>
            <TgBadge tone={selected.paymentStatus === "paid" ? "success" : "neutral"}>
              {selected.paymentStatus}
            </TgBadge>
          </div>
          <h2 className="text-[19px] font-bold">{selected.title}</h2>
          <p className="text-[13px] text-[var(--tg-hint)]">
            {EDITING_STYLE_LABELS[selected.style]} • Editor: {selected.assignedEditor}
          </p>
        </TgCard>

        <TgSection title="Progress Details">
          <div className="divide-y divide-[var(--tg-separator)] text-[14px]">
            <div className="flex justify-between px-4 py-3">
              <span className="text-[var(--tg-hint)]">Revisions Used</span>
              <span className="font-semibold">
                {selected.revisionCount} of {selected.revisionsAllowed}
              </span>
            </div>
            <div className="flex justify-between px-4 py-3">
              <span className="text-[var(--tg-hint)]">Deadline</span>
              <span className="font-semibold">
                {new Date(selected.deadline).toLocaleDateString()}
              </span>
            </div>
            <div className="flex justify-between px-4 py-3">
              <span className="text-[var(--tg-hint)]">Agreed Price</span>
              <span className="font-semibold">
                {selected.price} {selected.currency}
              </span>
            </div>
          </div>
        </TgSection>

        {selected.latestDeliveryUrl && (
          <TgButton
            onClick={() => {
              triggerHaptic("light");
              openExternalUrl(selected.latestDeliveryUrl!);
            }}
          >
            <HugeiconsIcon icon={Link01Icon} size={17} />
            Open Delivered Video
          </TgButton>
        )}

        {selected.status === "in_review" && (
          <div className="space-y-2.5">
            <TgButton
              onClick={() => {
                triggerHaptic("light");
                setApproveOpen(true);
              }}
            >
              <HugeiconsIcon icon={CheckmarkCircle02Icon} size={17} />
              Approve Final Cut
            </TgButton>
            <TgButton
              variant="secondary"
              onClick={() => {
                triggerHaptic("light");
                setRevisionOpen(true);
              }}
            >
              Request Revision ({selected.revisionCount}/{selected.revisionsAllowed})
            </TgButton>
          </div>
        )}

        <TgSheet
          open={revisionOpen}
          onClose={() => setRevisionOpen(false)}
          title="Request Revision"
        >
          <form onSubmit={handleRevisionSubmit} className="space-y-4">
            {selected.revisionCount >= selected.revisionsAllowed && (
              <p className="rounded-[10px] bg-[var(--tg-destructive)]/12 p-3 text-[12px] font-semibold text-[var(--tg-destructive)]">
                This revision exceeds your agreed allowance and will be flagged as out-of-scope.
              </p>
            )}
            <textarea
              rows={4}
              required
              minLength={5}
              value={revisionNotes}
              onChange={(e) => setRevisionNotes(e.target.value)}
              placeholder="List timecodes and changes needed..."
              className="w-full rounded-[12px] border border-[var(--tg-separator)] bg-[var(--tg-secondary-bg)] p-3 text-[14px] text-[var(--tg-text)] focus:outline-none"
            />
            <TgButton type="submit" loading={busy}>
              Submit Revision
            </TgButton>
          </form>
        </TgSheet>

        <TgSheet
          open={approveOpen}
          onClose={() => setApproveOpen(false)}
          title="Approve & Rate Cut"
        >
          <form onSubmit={handleApproveSubmit} className="space-y-4">
            <div className="flex justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => {
                    triggerHaptic("light");
                    setRating(star);
                  }}
                  className={`inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[12px] border ${
                    star <= rating
                      ? "border-transparent bg-[var(--tg-button)] text-[var(--tg-button-text)]"
                      : "border-[var(--tg-separator)] bg-[var(--tg-secondary-bg)] text-[var(--tg-hint)]"
                  }`}
                >
                  <HugeiconsIcon icon={StarIcon} size={20} />
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Optional feedback for Aymen & Amir..."
              className="w-full rounded-[12px] border border-[var(--tg-separator)] bg-[var(--tg-secondary-bg)] p-3 text-[14px] text-[var(--tg-text)] focus:outline-none"
            />
            <TgButton type="submit" loading={busy}>
              Confirm Final Approval
            </TgButton>
          </form>
        </TgSheet>
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <TgCard className="space-y-2 text-center">
        <p className="text-[16px] font-bold">No active projects</p>
        <p className="text-[13px] text-[var(--tg-subtitle)]">
          Accept a proposal in the Proposals tab to start your video edit.
        </p>
      </TgCard>
    );
  }

  return (
    <div className="tg-enter space-y-4">
      <TgSection title="Your Projects">
        <div className="divide-y divide-[var(--tg-separator)]">
          {projects.map((proj) => (
            <button
              key={proj.id}
              type="button"
              onClick={() => {
                triggerHaptic("light");
                onSelect(proj.id);
              }}
              className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left active:bg-[var(--tg-secondary-bg)]"
            >
              <div className="min-w-0">
                <p className="truncate text-[15px] font-semibold">{proj.title}</p>
                <p className="mt-0.5 text-[12px] text-[var(--tg-hint)]">
                  Revisions: {proj.revisionCount}/{proj.revisionsAllowed} • Editor: {proj.assignedEditor}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <TgBadge
                  tone={
                    proj.status === "paid_closed" || proj.status === "approved"
                      ? "success"
                      : proj.status === "in_review"
                        ? "accent"
                        : "neutral"
                  }
                >
                  {proj.status.replace("_", " ")}
                </TgBadge>
                <HugeiconsIcon icon={ArrowRight01Icon} size={16} className="text-[var(--tg-hint)]" />
              </div>
            </button>
          ))}
        </div>
      </TgSection>
    </div>
  );
}
