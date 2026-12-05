"use client";

import {
  EDITING_STYLE_LABELS,
  VIDEO_FORMAT_LABELS,
  type EditingStyle,
  type PortfolioItem,
  type VideoFormat,
} from "@alphacut/types";
import {
  AppIcon,
  Badge,
  Button,
  Card,
  Modal,
  PlayIcon,
  SectionHeader,
  Skeleton,
} from "@alphacut/ui";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { apiRequest } from "@/lib/api";

const FALLBACK_SHOWCASE: PortfolioItem[] = [
  {
    id: "sample-1",
    title: "SaaS Launch Breakdown — Motion UI",
    clientLabel: "Creator & SaaS Showcase",
    format: "short_form_9_16",
    style: "saas_animations",
    thumbnailUrl: "",
    fullVideoUrl: "https://t.me/Alphacut_co",
    highlightMetric: "60FPS Motion",
    featured: true,
    order: 1,
  },
  {
    id: "sample-2",
    title: "High-Retention Documentary Essay",
    clientLabel: "YouTube Long-Form",
    format: "long_form_16_9",
    style: "storytelling_explainer",
    thumbnailUrl: "",
    fullVideoUrl: "https://t.me/Alphacut_co",
    highlightMetric: "AVD +74%",
    featured: true,
    order: 2,
  },
  {
    id: "sample-3",
    title: "Hook-Driven Founder Talking-Head",
    clientLabel: "Reels / TikTok / Shorts",
    format: "short_form_9_16",
    style: "hook_driven_talking_head",
    thumbnailUrl: "",
    fullVideoUrl: "https://t.me/Alphacut_co",
    highlightMetric: "3s Hook Lock",
    featured: true,
    order: 3,
  },
];

export function PortfolioView() {
  const [formatFilter, setFormatFilter] = useState<"all" | VideoFormat>("all");
  const [styleFilter, setStyleFilter] = useState<"all" | EditingStyle>("all");
  const [selectedItem, setSelectedItem] = useState<PortfolioItem | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["public", "portfolio", formatFilter, styleFilter],
    queryFn: () =>
      apiRequest<PortfolioItem[]>(
        `/api/public/portfolio?format=${formatFilter}&style=${styleFilter}`,
      ),
  });

  const rawItems = data && data.length > 0 ? data : FALLBACK_SHOWCASE;
  const items = rawItems.filter((item) => {
    if (formatFilter !== "all" && item.format !== formatFilter) return false;
    if (styleFilter !== "all" && item.style !== styleFilter) return false;
    return true;
  });

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="ALPHA CUT → Selected Works"
        title="Portfolio"
        numeral="01"
        subtitle="Filter by format (9:16 vs 16:9) or signature editing style."
      />

      {/* Filter Controls */}
      <Card padding="sm" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono-spec mr-1 text-[11px] font-bold uppercase text-[var(--ac-ink-muted)]">
            Format:
          </span>
          {(
            [
              ["all", "All"],
              ["short_form_9_16", VIDEO_FORMAT_LABELS.short_form_9_16],
              ["long_form_16_9", VIDEO_FORMAT_LABELS.long_form_16_9],
            ] as const
          ).map(([val, label]) => (
            <Button
              key={val}
              size="sm"
              variant={formatFilter === val ? "primary" : "outline"}
              onClick={() => setFormatFilter(val)}
            >
              {label}
            </Button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono-spec mr-1 text-[11px] font-bold uppercase text-[var(--ac-ink-muted)]">
            Style:
          </span>
          <Button
            size="sm"
            variant={styleFilter === "all" ? "primary" : "outline"}
            onClick={() => setStyleFilter("all")}
          >
            All Styles
          </Button>
          {(Object.entries(EDITING_STYLE_LABELS) as [EditingStyle, string][]).map(
            ([key, label]) => (
              <Button
                key={key}
                size="sm"
                variant={styleFilter === key ? "primary" : "outline"}
                onClick={() => setStyleFilter(key)}
              >
                {label}
              </Button>
            ),
          )}
        </div>
      </Card>

      {isLoading ? (
        <div className="grid gap-5 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-72 rounded-[18px]" />
          ))}
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Card
              key={item.id}
              variant="bento"
              padding="none"
              className="group overflow-hidden transition-transform duration-200 hover:-translate-y-1"
            >
              <button
                type="button"
                onClick={() => setSelectedItem(item)}
                className="relative flex h-48 w-full cursor-pointer items-center justify-center overflow-hidden border-b-2 border-[var(--ac-border)] bg-[#1B100C] text-[#FAF0E4]"
              >
                {item.thumbnailUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.thumbnailUrl}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-2 px-4 text-center">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#FAF0E4] bg-[#C87D3B] text-[#FAF0E4]">
                      <AppIcon icon={PlayIcon} size={20} />
                    </span>
                    <span className="font-mono-spec text-[11px] opacity-80">
                      {VIDEO_FORMAT_LABELS[item.format]}
                    </span>
                  </div>
                )}
                {item.highlightMetric && (
                  <Badge tone="leaf" className="absolute right-3 top-3">
                    {item.highlightMetric}
                  </Badge>
                )}
              </button>

              <div className="p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="neutral">{EDITING_STYLE_LABELS[item.style]}</Badge>
                </div>
                <h2 className="mt-3 text-[17px] font-extrabold">{item.title}</h2>
                {item.clientLabel && (
                  <p className="mt-1 text-[13px] text-[var(--ac-ink-muted)]">{item.clientLabel}</p>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(selectedItem)}
        onClose={() => setSelectedItem(null)}
        title={selectedItem?.title ?? "Portfolio Sample"}
        description={selectedItem ? EDITING_STYLE_LABELS[selectedItem.style] : undefined}
      >
        {selectedItem && (
          <div className="space-y-4">
            {selectedItem.previewClipUrl ? (
              <video
                src={selectedItem.previewClipUrl}
                controls
                autoPlay
                className="w-full rounded-[14px] border-2 border-[var(--ac-border)] bg-black"
              />
            ) : (
              <Card variant="muted">
                <p className="text-[14px] text-[var(--ac-ink-muted)]">
                  Open the full deliverable or ask Aymen &amp; Amir in Telegram DM for private
                  unlisted client cuts in this style.
                </p>
              </Card>
            )}
            <a
              href={selectedItem.fullVideoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[14px] border-2 border-[var(--ac-border)] bg-[var(--ac-bronze-fill)] text-[14px] font-bold text-[#FAF0E4]"
            >
              <AppIcon icon={PlayIcon} size={16} />
              Open Full Sample
            </a>
          </div>
        )}
      </Modal>
    </div>
  );
}
