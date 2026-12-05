"use client";

import {
  EDITING_STYLE_LABELS,
  type Currency,
  type EditingStyle,
  type FounderEditor,
  type PackageTier,
  type ProposalRecord,
  type UserPublic,
  type VideoFormat,
} from "@alphacut/types";
import { AppIcon, Badge, Button, Card, Input, Modal, PlusSignIcon, Textarea, toast } from "@alphacut/ui";
import { useState, type FormEvent } from "react";
import { ApiClientError, apiRequest } from "@/lib/api";

export interface AdminClientRow extends UserPublic {
  projectCount: number;
  lifetimeSpendUsd: number;
}

export function AdminProposalsTab({
  clients,
  proposals,
  onRefresh,
}: {
  clients: AdminClientRow[];
  proposals: ProposalRecord[];
  onRefresh: () => Promise<void>;
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProposal, setEditingProposal] = useState<ProposalRecord | null>(null);
  const [busy, setBusy] = useState(false);

  const [clientId, setClientId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [format, setFormat] = useState<VideoFormat>("short_form_9_16");
  const [style, setStyle] = useState<EditingStyle>("viral_animation_breakdowns");
  const [tier, setTier] = useState<PackageTier>("professional");
  const [price, setPrice] = useState("95");
  const [currency, setCurrency] = useState<Currency>("USD");
  const [revisionsAllowed, setRevisionsAllowed] = useState("2");
  const [deadline, setDeadline] = useState(() =>
    new Date(Date.now() + 3 * 86_400_000).toISOString().slice(0, 10),
  );
  const [assignedEditor, setAssignedEditor] = useState<FounderEditor>("shared");
  const [rawFootageUrl, setRawFootageUrl] = useState("");

  const openCreate = () => {
    setEditingProposal(null);
    setClientId(clients[0]?.id ?? "");
    setTitle("");
    setDescription("");
    setPrice("95");
    setRawFootageUrl("");
    setModalOpen(true);
  };

  const openEditResend = (prop: ProposalRecord) => {
    setEditingProposal(prop);
    setClientId(prop.clientId);
    setTitle(prop.title);
    setDescription(prop.description);
    setFormat(prop.format);
    setStyle(prop.style);
    setTier(prop.tier);
    setPrice(String(prop.price));
    setCurrency(prop.currency);
    setRevisionsAllowed(String(prop.revisionsAllowed));
    setDeadline(prop.deadline.slice(0, 10));
    setAssignedEditor(prop.assignedEditor);
    setRawFootageUrl(prop.rawFootageUrl ?? "");
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = {
        ...(editingProposal ? {} : { clientId }),
        title: title.trim(),
        description: description.trim(),
        format,
        style,
        tier,
        price: Number(price),
        currency,
        revisionsAllowed: Number(revisionsAllowed),
        deadline: new Date(deadline).toISOString(),
        assignedEditor,
        ...(rawFootageUrl.trim() ? { rawFootageUrl: rawFootageUrl.trim() } : {}),
      };

      if (editingProposal) {
        await apiRequest(`/api/proposals/${editingProposal.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        toast.success("Proposal updated & resent to client");
      } else {
        await apiRequest("/api/proposals", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast.success("Proposal sent", "Appeared in Client Portal & Telegram Bot alert dispatched.");
      }
      setModalOpen(false);
      await onRefresh();
    } catch (err) {
      toast.error(
        "Proposal action failed",
        err instanceof ApiClientError ? err.message : "Verify all fields.",
      );
    } finally {
      setBusy(false);
    }
  };

  const handleCloseProposal = async (id: string) => {
    try {
      await apiRequest(`/api/proposals/${id}/close`, { method: "POST" });
      toast.info("Proposal closed");
      await onRefresh();
    } catch (err) {
      toast.error("Failed", err instanceof ApiClientError ? err.message : "Could not close.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[20px] font-extrabold">Proposals ({proposals.length})</h2>
        <Button onClick={openCreate} disabled={clients.length === 0}>
          <AppIcon icon={PlusSignIcon} size={16} />
          Create Proposal
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {proposals.map((prop) => {
          const client = clients.find((c) => c.id === prop.clientId);
          return (
            <Card key={prop.id} variant="bento" className="flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Badge
                    tone={
                      prop.status === "accepted"
                        ? "leaf"
                        : prop.status === "rejected"
                          ? "danger"
                          : prop.status === "sent"
                            ? "sky"
                            : "neutral"
                    }
                  >
                    {prop.status} • v{prop.version}
                  </Badge>
                  <span className="font-mono-spec text-[14px] font-bold text-[var(--ac-accent)]">
                    {prop.price} {prop.currency}
                  </span>
                </div>
                <h3 className="mt-2.5 text-[17px] font-extrabold">{prop.title}</h3>
                <p className="text-[12px] font-semibold text-[var(--ac-ink-muted)]">
                  Client: {client?.name ?? prop.clientId}{" "}
                  {client?.telegramUsername ? `(@${client.telegramUsername})` : ""}
                </p>
                <p className="mt-2 text-[13px] text-[var(--ac-ink-muted)]">{prop.description}</p>
                {prop.rejectionReason && (
                  <p className="mt-2 rounded-[8px] bg-[var(--color-danger-bg)] p-2 text-[12px] text-[var(--ac-danger)]">
                    Rejected reason: {prop.rejectionReason}
                  </p>
                )}
              </div>

              {prop.status !== "accepted" && prop.status !== "closed" && (
                <div className="flex flex-wrap gap-2 border-t border-dashed border-[var(--ac-border-subtle)] pt-3">
                  <Button size="sm" variant="secondary" onClick={() => openEditResend(prop)}>
                    Edit &amp; Resend
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => void handleCloseProposal(prop.id)}
                  >
                    Close
                  </Button>
                </div>
              )}
            </Card>
          );
        })}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingProposal ? "Edit & Resend Proposal" : "Create Client Proposal"}
      >
        <form onSubmit={handleSubmit} className="max-h-[75vh] space-y-3 overflow-y-auto pr-1">
          {!editingProposal && (
            <div className="flex flex-col gap-1">
              <label className="text-[13px] font-semibold">Registered Client</label>
              <select
                required
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                className="h-11 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-bg-card)] px-3 text-[14px]"
              >
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.email}) {c.telegramUsername ? `— @${c.telegramUsername}` : ""}
                  </option>
                ))}
              </select>
            </div>
          )}
          <Input label="Project Title" required value={title} onChange={(e) => setTitle(e.target.value)} />
          <Textarea
            label="Agreed Scope & Deliverables"
            required
            minLength={10}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-[13px] font-semibold">Format</label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as VideoFormat)}
                className="h-11 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-bg-card)] px-3 text-[13px]"
              >
                <option value="short_form_9_16">Short-Form (9:16)</option>
                <option value="long_form_16_9">Long-Form (16:9)</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[13px] font-semibold">Style</label>
              <select
                value={style}
                onChange={(e) => setStyle(e.target.value as EditingStyle)}
                className="h-11 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-bg-card)] px-3 text-[13px]"
              >
                {(Object.entries(EDITING_STYLE_LABELS) as [EditingStyle, string][]).map(
                  ([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ),
                )}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Input label="Price" type="number" required value={price} onChange={(e) => setPrice(e.target.value)} />
            <div className="flex flex-col gap-1">
              <label className="text-[13px] font-semibold">Currency</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as Currency)}
                className="h-11 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-bg-card)] px-3 text-[13px]"
              >
                <option value="USD">USD</option>
                <option value="ETB">ETB</option>
              </select>
            </div>
            <Input
              label="Revisions"
              type="number"
              min={0}
              max={20}
              required
              value={revisionsAllowed}
              onChange={(e) => setRevisionsAllowed(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input label="Deadline" type="date" required value={deadline} onChange={(e) => setDeadline(e.target.value)} />
            <div className="flex flex-col gap-1">
              <label className="text-[13px] font-semibold">Assigned Editor</label>
              <select
                value={assignedEditor}
                onChange={(e) => setAssignedEditor(e.target.value as FounderEditor)}
                className="h-11 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-bg-card)] px-3 text-[13px]"
              >
                <option value="shared">Shared (Aymen &amp; Amir)</option>
                <option value="aymen">Aymen</option>
                <option value="amir">Amir</option>
              </select>
            </div>
          </div>

          <Input
            label="Raw Footage URL (Optional Drive/Frame.io)"
            type="url"
            value={rawFootageUrl}
            onChange={(e) => setRawFootageUrl(e.target.value)}
            placeholder="https://drive.google.com/..."
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={busy}>
              {editingProposal ? "Resend Proposal" : "Send Proposal"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
