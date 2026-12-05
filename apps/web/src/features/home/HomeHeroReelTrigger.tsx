"use client";

import { AppIcon, Modal, PlayIcon, SketchButton } from "@alphacut/ui";
import Link from "next/link";
import { useState } from "react";

export function HomeHeroReelTrigger() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="flex items-center gap-3 md:mt-10 md:flex-col md:items-end">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Watch Showreel"
          title="Watch Showreel"
          className="inline-flex h-[52px] w-[52px] cursor-pointer items-center justify-center rounded-full border-[2.5px] border-[var(--ac-border)] bg-[var(--ac-surface)] text-[var(--ac-ink)] [box-shadow:4px_4px_0px_var(--ac-border)] transition-all duration-200 hover:rotate-6 hover:scale-108 hover:bg-[var(--ac-accent)] hover:text-[#FFF9F2] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
        >
          <AppIcon icon={PlayIcon} size={20} />
        </button>
        <span className="font-mono-spec text-[11px] font-bold tracking-[0.06em] text-[var(--ac-ink-muted)]">
          WATCH REEL
        </span>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Retention & Motion Showreel Preview"
        description="ALPHA CUT // STUDIO REEL"
        className="max-w-2xl"
      >
        <div
          className="flex aspect-video flex-col items-center justify-center gap-3 rounded-[16px] border-2 border-[var(--ac-border)] p-6 text-center text-[#FAF0E4]"
          style={{
            background: "linear-gradient(135deg, #2B120B 0%, #3E1B11 55%, #8F531E 100%)",
          }}
        >
          <span className="font-mono-spec rounded-full bg-[#FAF0E4]/15 px-3 py-1 text-[11px] font-bold">
            00:00:00:00 — 00:01:45:00 • 4K 60FPS
          </span>
          <p className="font-doodle text-[28px] leading-none sm:text-[38px]">
            HOOK. RETAIN. SCALE.
          </p>
          <p className="max-w-md text-[13.5px] text-[#FAF0E4]/85">
            High-retention YouTube documentaries, kinetic short-form hooks, and bespoke 3D motion
            sequences cut by Aymen &amp; Amir.
          </p>
          <div className="pt-2">
            <Link href="/portfolio" onClick={() => setOpen(false)}>
              <SketchButton variant="alpha-cream">Open Full Portfolio →</SketchButton>
            </Link>
          </div>
        </div>
      </Modal>
    </>
  );
}
