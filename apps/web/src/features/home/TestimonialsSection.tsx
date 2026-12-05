"use client";

import { AppIcon, Badge, Card, Skeleton, StarIcon } from "@alphacut/ui";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";

interface PublicTestimonial {
  id: string;
  clientName: string;
  clientBrand?: string;
  rating: number;
  comment?: string;
  createdAt: string;
}

export function TestimonialsSection() {
  const { data, isLoading } = useQuery({
    queryKey: ["public", "testimonials"],
    queryFn: () => apiRequest<PublicTestimonial[]>("/api/public/testimonials"),
  });

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-36 rounded-[18px]" />
        ))}
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <Card variant="muted" className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-bold text-[15px]">Client Testimonials Verified Inside Portal</p>
          <p className="mt-1 text-[13px] text-[var(--ac-ink-muted)]">
            Every approved AlphaCut edit invites a 1–5 star rating curated by Aymen &amp; Amir.
          </p>
        </div>
        <Badge tone="leaf">100% Verified Clients</Badge>
      </Card>
    );
  }

  return (
    <div className="grid gap-5 md:grid-cols-3">
      {data.map((review) => (
        <Card key={review.id} variant="bento" className="flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center gap-1 text-[var(--ac-accent)]">
              {Array.from({ length: review.rating }).map((_, idx) => (
                <AppIcon key={idx} icon={StarIcon} size={16} />
              ))}
            </div>
            {review.comment && (
              <p className="mt-3 text-[14px] leading-relaxed text-[var(--ac-ink)]">
                &ldquo;{review.comment}&rdquo;
              </p>
            )}
          </div>
          <div className="border-t border-dashed border-[var(--ac-border-subtle)] pt-3">
            <p className="text-[14px] font-bold">{review.clientName}</p>
            {review.clientBrand && (
              <p className="font-mono-spec text-[11px] text-[var(--ac-ink-muted)]">
                {review.clientBrand}
              </p>
            )}
          </div>
        </Card>
      ))}
    </div>
  );
}
