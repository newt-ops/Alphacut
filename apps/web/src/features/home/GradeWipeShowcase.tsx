"use client";

import { useRef, useState } from "react";

/** Interactive Raw Log vs Final AlphaCut Grade comparison slider from Card 01 of the UI Kit. */
export function GradeWipeShowcase() {
  const boxRef = useRef<HTMLDivElement | null>(null);
  const [splitPct, setSplitPct] = useState(50);

  const updateFromClientX = (clientX: number) => {
    const el = boxRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = Math.max(8, Math.min(92, ((clientX - rect.left) / rect.width) * 100));
    setSplitPct(pct);
  };

  return (
    <div className="rounded-[20px] border-[3px] border-[var(--ac-border)] bg-[var(--ac-surface)] p-4 [box-shadow:var(--ac-shadow-card)] sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono-spec text-[11px] font-bold uppercase tracking-[0.05em] text-[var(--ac-ink-muted)]">
          INTERACTIVE GRADE WIPE // MOVE CURSOR OR DRAG
        </span>
        <span className="font-mono-spec text-[11px] font-bold text-[var(--ac-accent)]">
          {Math.round(100 - splitPct)}% GRADED
        </span>
      </div>

      <div
        ref={boxRef}
        onMouseMove={(e) => updateFromClientX(e.clientX)}
        onTouchMove={(e) => {
          if (e.touches[0]) updateFromClientX(e.touches[0].clientX);
        }}
        className="relative h-40 w-full cursor-ew-resize select-none overflow-hidden rounded-[14px] border-2 border-[var(--ac-border)] sm:h-48"
      >
        <div
          className="absolute inset-0 flex items-center justify-between px-5 sm:px-7"
          style={{
            background: "linear-gradient(135deg, #6E6A67 0%, #98938E 50%, #585451 100%)",
            color: "#EAE6E1",
            filter: "saturate(0.25) contrast(0.85)",
          }}
        >
          <div>
            <p className="font-mono-spec text-[11px] font-bold">S-LOG3 FLAT CAMERA RAW</p>
            <p className="font-doodle mt-1 text-[24px] sm:text-[28px]">RAW FOOTAGE</p>
          </div>
        </div>

        <div
          className="absolute inset-0 flex items-center justify-between px-5 sm:px-7"
          style={{
            background: "linear-gradient(135deg, #2A120A 0%, #B87333 52%, #E28B44 100%)",
            color: "#FAF0E4",
            clipPath: `inset(0 0 0 ${splitPct.toFixed(1)}%)`,
          }}
        >
          <div className="ml-auto text-right">
            <p className="font-mono-spec text-[11px] font-bold">ALPHACUT ACES WARM LUT + VFX</p>
            <p className="font-doodle mt-1 text-[24px] sm:text-[28px]">FINAL MASTER</p>
          </div>
        </div>

        <div
          className="pointer-events-none absolute inset-y-0 w-[2.5px] bg-[#FAF0E4]"
          style={{
            left: `${splitPct.toFixed(1)}%`,
            boxShadow: "0 0 0 1.5px #3E1B11",
          }}
        >
          <div className="font-mono-spec absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border-2 border-[#3E1B11] bg-[#FAF0E4] px-2.5 py-1 text-[10px] font-bold text-[#3E1B11]">
            RAW | CUT
          </div>
        </div>
      </div>
    </div>
  );
}
