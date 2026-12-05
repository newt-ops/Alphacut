"use client";

import {
  EDITING_STYLE_LABELS,
  type EditingStyle,
  type PortfolioItem,
  type VideoFormat,
} from "@alphacut/types";
import {
  AppIcon,
  Badge,
  Button,
  Card,
  Delete02Icon,
  Input,
  Modal,
  PlusSignIcon,
  StarIcon,
  toast,
} from "@alphacut/ui";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { ApiClientError, apiRequest } from "@/lib/api";
import { uploadImageToCloudinary } from "@/lib/cloudinary";
import type { AdminClientRow } from "./AdminProposalsTab";

export interface AdminReviewRow {
  id: string;
  projectId: string;
  clientName: string;
  clientBrand?: string;
  rating: number;
  comment?: string;
  featuredOnWebsite: boolean;
}

export function AdminCmsTab({
  clients,
  reviews,
  portfolio,
  onRefresh,
}: {
  clients: AdminClientRow[];
  reviews: AdminReviewRow[];
  portfolio: PortfolioItem[];
  onRefresh: () => Promise<void>;
}) {
  const [portfolioOpen, setPortfolioOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [clientLabel, setClientLabel] = useState("");
  const [format, setFormat] = useState<VideoFormat>("short_form_9_16");
  const [style, setStyle] = useState<EditingStyle>("viral_animation_breakdowns");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [fullVideoUrl, setFullVideoUrl] = useState("");
  const [highlightMetric, setHighlightMetric] = useState("");
  const [busy, setBusy] = useState(false);

  const toggleFeatured = async (rev: AdminReviewRow) => {
    try {
      await apiRequest(`/api/admin/reviews/${rev.id}`, {
        method: "PATCH",
        body: JSON.stringify({ featuredOnWebsite: !rev.featuredOnWebsite }),
      });
      toast.success(rev.featuredOnWebsite ? "Removed from public site" : "Featured on public site");
      await onRefresh();
    } catch (err) {
      toast.error("Failed", err instanceof ApiClientError ? err.message : "Try again.");
    }
  };

  const handleThumbUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await uploadImageToCloudinary(
        file,
        "/api/admin/cloudinary-signature",
        "portfolio",
      );
      setThumbnailUrl(url);
      toast.success("Thumbnail uploaded to Cloudinary");
    } catch {
      toast.error("Upload failed");
    }
  };

  const handleAddPortfolio = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await apiRequest("/api/admin/portfolio", {
        method: "POST",
        body: JSON.stringify({
          title: title.trim(),
          clientLabel: clientLabel.trim() || undefined,
          format,
          style,
          thumbnailUrl: thumbnailUrl.trim(),
          fullVideoUrl: fullVideoUrl.trim(),
          highlightMetric: highlightMetric.trim() || undefined,
          featured: true,
          order: portfolio.length + 1,
        }),
      });
      toast.success("Portfolio item added");
      setPortfolioOpen(false);
      setTitle("");
      setThumbnailUrl("");
      setFullVideoUrl("");
      await onRefresh();
    } catch (err) {
      toast.error("Failed", err instanceof ApiClientError ? err.message : "Verify URLs.");
    } finally {
      setBusy(false);
    }
  };

  const handleDeletePortfolio = async (id: string) => {
    try {
      await apiRequest(`/api/admin/portfolio/${id}`, { method: "DELETE" });
      toast.info("Portfolio item deleted");
      await onRefresh();
    } catch {
      toast.error("Delete failed");
    }
  };

  return (
    <div className="space-y-10">
      {/* Client Directory */}
      <section className="space-y-4">
        <h2 className="text-[20px] font-extrabold">Client Directory ({clients.length})</h2>
        <div className="grid gap-3 md:grid-cols-3">
          {clients.map((c) => (
            <Card key={c.id} padding="sm">
              <div className="flex items-center justify-between gap-2">
                <p className="font-bold">{c.name}</p>
                <Badge tone={c.telegramLinked ? "sky" : "neutral"}>
                  {c.telegramLinked ? (c.telegramUsername ? `@${c.telegramUsername}` : "TG Linked") : "No TG"}
                </Badge>
              </div>
              <p className="mt-1 text-[12px] text-[var(--ac-ink-muted)]">{c.email}</p>
              <p className="font-mono-spec mt-2 text-[11px] font-bold">
                {c.projectCount} projects • LTV ${c.lifetimeSpendUsd}
              </p>
            </Card>
          ))}
        </div>
      </section>

      {/* Testimonial Curation */}
      <section className="space-y-4">
        <h2 className="text-[20px] font-extrabold">Client Reviews ({reviews.length})</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {reviews.map((rev) => (
            <Card key={rev.id} className="flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-1 text-[var(--ac-accent)]">
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <AppIcon key={idx} icon={StarIcon} size={14} />
                  ))}
                </div>
                <p className="mt-1 text-[14px] font-bold">{rev.clientName}</p>
                {rev.comment && (
                  <p className="mt-1 text-[12px] text-[var(--ac-ink-muted)]">{rev.comment}</p>
                )}
              </div>
              <Button
                size="sm"
                variant={rev.featuredOnWebsite ? "leaf" : "outline"}
                onClick={() => void toggleFeatured(rev)}
              >
                {rev.featuredOnWebsite ? "Featured" : "Feature"}
              </Button>
            </Card>
          ))}
        </div>
      </section>

      {/* Portfolio CMS */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[20px] font-extrabold">Portfolio CMS ({portfolio.length})</h2>
          <Button size="sm" onClick={() => setPortfolioOpen(true)}>
            <AppIcon icon={PlusSignIcon} size={15} />
            Add Work
          </Button>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {portfolio.map((item) => (
            <Card key={item.id} padding="sm" className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[14px] font-bold">{item.title}</p>
                <p className="text-[12px] text-[var(--ac-ink-muted)]">
                  {EDITING_STYLE_LABELS[item.style]}
                </p>
              </div>
              <Button
                size="sm"
                variant="danger"
                onClick={() => void handleDeletePortfolio(item.id)}
              >
                <AppIcon icon={Delete02Icon} size={14} />
              </Button>
            </Card>
          ))}
        </div>
      </section>

      <Modal open={portfolioOpen} onClose={() => setPortfolioOpen(false)} title="Add Portfolio Item">
        <form onSubmit={handleAddPortfolio} className="space-y-3">
          <Input label="Title" required value={title} onChange={(e) => setTitle(e.target.value)} />
          <Input label="Client / Format Label" value={clientLabel} onChange={(e) => setClientLabel(e.target.value)} />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as VideoFormat)}
              className="h-11 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-bg-card)] px-3 text-[13px]"
            >
              <option value="short_form_9_16">Short-Form (9:16)</option>
              <option value="long_form_16_9">Long-Form (16:9)</option>
            </select>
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
          <div className="space-y-1">
            <label className="text-[12px] font-semibold">Upload Thumbnail (Cloudinary)</label>
            <input type="file" accept="image/*" onChange={handleThumbUpload} className="block w-full text-[13px]" />
          </div>
          <Input
            label="Thumbnail URL"
            type="url"
            required
            value={thumbnailUrl}
            onChange={(e) => setThumbnailUrl(e.target.value)}
          />
          <Input
            label="Full Video Link (YouTube / Drive / Vimeo)"
            type="url"
            required
            value={fullVideoUrl}
            onChange={(e) => setFullVideoUrl(e.target.value)}
          />
          <Input label="Metric Badge (e.g. AVD +74%)" value={highlightMetric} onChange={(e) => setHighlightMetric(e.target.value)} />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setPortfolioOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={busy}>
              Publish Work
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
