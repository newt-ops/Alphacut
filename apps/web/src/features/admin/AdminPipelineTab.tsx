"use client";

import type { FounderEditor, ProjectRecord } from "@alphacut/types";
import { Badge, Button, Card, Input, Modal, Textarea, toast } from "@alphacut/ui";
import { useState, type FormEvent } from "react";
import { ApiClientError, apiRequest } from "@/lib/api";

export function AdminPipelineTab({
  projects,
  onRefresh,
}: {
  projects: ProjectRecord[];
  onRefresh: () => Promise<void>;
}) {
  const [deliverTarget, setDeliverTarget] = useState<ProjectRecord | null>(null);
  const [deliveryUrl, setDeliveryUrl] = useState("");
  const [deliveryNote, setDeliveryNote] = useState("");

  const [assignTarget, setAssignTarget] = useState<ProjectRecord | null>(null);
  const [assignedEditor, setAssignedEditor] = useState<FounderEditor>("shared");
  const [rawFootageUrl, setRawFootageUrl] = useState("");
  const [busy, setBusy] = useState(false);

  const handleDeliver = async (e: FormEvent) => {
    e.preventDefault();
    if (!deliverTarget) return;
    setBusy(true);
    try {
      await apiRequest(`/api/projects/${deliverTarget.id}/deliver`, {
        method: "POST",
        body: JSON.stringify({
          deliveryUrl: deliveryUrl.trim(),
          ...(deliveryNote.trim() ? { deliveryNote: deliveryNote.trim() } : {}),
        }),
      });
      toast.success("Delivery submitted", "Project moved to In Review & client notified on Telegram.");
      setDeliverTarget(null);
      setDeliveryUrl("");
      setDeliveryNote("");
      await onRefresh();
    } catch (err) {
      toast.error("Delivery failed", err instanceof ApiClientError ? err.message : "Check HTTPS URL.");
    } finally {
      setBusy(false);
    }
  };

  const handleAssign = async (e: FormEvent) => {
    e.preventDefault();
    if (!assignTarget) return;
    setBusy(true);
    try {
      await apiRequest(`/api/projects/${assignTarget.id}/assign`, {
        method: "PATCH",
        body: JSON.stringify({
          assignedEditor,
          ...(rawFootageUrl.trim() ? { rawFootageUrl: rawFootageUrl.trim() } : {}),
        }),
      });
      toast.success("Project assignment updated");
      setAssignTarget(null);
      await onRefresh();
    } catch (err) {
      toast.error("Update failed", err instanceof ApiClientError ? err.message : "Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-[20px] font-extrabold">Production Pipeline ({projects.length})</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {projects.map((proj) => (
          <Card key={proj.id} variant="bento" className="flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <Badge
                  tone={
                    proj.status === "paid_closed" || proj.status === "approved"
                      ? "leaf"
                      : proj.status === "in_review"
                        ? "sky"
                        : proj.status === "revision_requested"
                          ? "warning"
                          : "accent"
                  }
                >
                  {proj.status.replace("_", " ")}
                </Badge>
                {proj.outOfScopeRevisionFlagged && <Badge tone="danger">Out-of-Scope Rev</Badge>}
              </div>

              <h3 className="mt-2.5 text-[17px] font-extrabold">{proj.title}</h3>
              <p className="font-mono-spec mt-1 text-[12px] text-[var(--ac-ink-muted)]">
                Editor: {proj.assignedEditor} • Revisions: {proj.revisionCount}/{proj.revisionsAllowed} •
                Due {new Date(proj.deadline).toLocaleDateString()}
              </p>

              {proj.latestDeliveryUrl && (
                <a
                  href={proj.latestDeliveryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-block text-[12px] font-bold text-[var(--ac-accent)] hover:underline"
                >
                  Latest Delivery Link →
                </a>
              )}
            </div>

            {proj.status !== "paid_closed" && (
              <div className="flex flex-wrap gap-2 border-t border-dashed border-[var(--ac-border-subtle)] pt-3">
                <Button
                  size="sm"
                  onClick={() => {
                    setDeliveryUrl(proj.latestDeliveryUrl ?? "");
                    setDeliverTarget(proj);
                  }}
                >
                  Send Delivery Link
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setAssignedEditor(proj.assignedEditor);
                    setRawFootageUrl(proj.rawFootageUrl ?? "");
                    setAssignTarget(proj);
                  }}
                >
                  Assign / Links
                </Button>
              </div>
            )}
          </Card>
        ))}
      </div>

      <Modal
        open={Boolean(deliverTarget)}
        onClose={() => setDeliverTarget(null)}
        title="Deliver External Video Cut"
        description="Paste a Google Drive, Frame.io, Dropbox, or Vimeo HTTPS link."
      >
        <form onSubmit={handleDeliver} className="space-y-4">
          <Input
            label="External Video URL (HTTPS)"
            type="url"
            required
            value={deliveryUrl}
            onChange={(e) => setDeliveryUrl(e.target.value)}
            placeholder="https://drive.google.com/file/d/..."
          />
          <Textarea
            label="Delivery Note (Optional)"
            value={deliveryNote}
            onChange={(e) => setDeliveryNote(e.target.value)}
            placeholder="V1 cut ready for review..."
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setDeliverTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={busy}>
              Send to Client
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(assignTarget)}
        onClose={() => setAssignTarget(null)}
        title="Assign Editor & Footage Link"
      >
        <form onSubmit={handleAssign} className="space-y-4">
          <div className="flex flex-col gap-1">
            <label className="text-[13px] font-semibold">Primary Editor</label>
            <select
              value={assignedEditor}
              onChange={(e) => setAssignedEditor(e.target.value as FounderEditor)}
              className="h-11 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-bg-card)] px-3 text-[14px]"
            >
              <option value="shared">Shared (Aymen &amp; Amir)</option>
              <option value="aymen">Aymen</option>
              <option value="amir">Amir</option>
            </select>
          </div>
          <Input
            label="Raw Footage URL"
            type="url"
            value={rawFootageUrl}
            onChange={(e) => setRawFootageUrl(e.target.value)}
            placeholder="https://drive.google.com/..."
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setAssignTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={busy}>
              Save
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
