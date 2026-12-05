"use client";

import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "../utils/cn.js";

export type SketchVariant = "alpha-bronze" | "alpha-cream" | "duo-sky" | "duo-leaf";

const PALETTES: Record<
  SketchVariant,
  { face: string; shadowBg: string; ink: string; text: string; glint: string }
> = {
  "alpha-bronze": {
    face: "#C87D3B",
    shadowBg: "#E6BA90",
    ink: "#2B1109",
    text: "#FAF0E4",
    glint: "#FAF0E4",
  },
  "alpha-cream": {
    face: "#FAF0E4",
    shadowBg: "#E4CEB4",
    ink: "#3E1B11",
    text: "#3E1B11",
    glint: "#FFFFFF",
  },
  "duo-sky": {
    face: "#25B0F7",
    shadowBg: "#8AD6FC",
    ink: "#16232E",
    text: "#FFFFFF",
    glint: "#FFFFFF",
  },
  "duo-leaf": {
    face: "#68D618",
    shadowBg: "#B6EB8C",
    ink: "#162B0B",
    text: "#FFFFFF",
    glint: "#FFFFFF",
  },
};

export interface SketchButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: SketchVariant;
  hatch?: "slant" | "cross";
  children: ReactNode;
}

/**
 * Hand-shaded 3D tactile button with 45-degree pen-hatched extruded base,
 * specular glints, and physical downward keycap press physics.
 */
export function SketchButton({
  variant = "alpha-bronze",
  hatch = "slant",
  className,
  children,
  disabled,
  ...props
}: SketchButtonProps) {
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const [size, setSize] = useState({ width: 180, height: 48 });
  const [pressed, setPressed] = useState(false);

  useEffect(() => {
    const el = btnRef.current;
    if (!el) return;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setSize({ width: Math.round(rect.width), height: Math.round(rect.height) });
      }
    };

    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [children]);

  const pal = PALETTES[variant];
  const inset = 2;
  const depth = 6;
  const boxW = Math.max(40, size.width - inset * 2);
  const boxH = Math.max(32, size.height - inset * 2);
  const rx = Math.min(Math.round(boxH * 0.44), 22);
  const glintX = inset + Math.max(11, rx * 0.56);
  const glintY = inset + 8;
  const glintEndX = glintX + Math.min(20, boxW * 0.14);
  const glintDotX = glintEndX + 6.5;
  const patternId = `ac-hatch-${rawId}`;
  const shiftY = pressed ? depth - 1 : 0;

  return (
    <button
      ref={btnRef}
      disabled={disabled}
      onPointerDown={() => !disabled && setPressed(true)}
      onPointerUp={() => setPressed(false)}
      onPointerLeave={() => setPressed(false)}
      onBlur={() => setPressed(false)}
      className={cn(
        "group relative mb-[7px] inline-flex cursor-pointer select-none items-center justify-center bg-transparent px-6 py-3 outline-none focus-visible:outline-2 focus-visible:outline-dashed focus-visible:outline-offset-4 focus-visible:outline-[var(--ac-accent)] disabled:cursor-not-allowed disabled:opacity-55",
        className,
      )}
      {...props}
    >
      <svg
        viewBox={`0 0 ${size.width} ${size.height + depth}`}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      >
        <defs>
          <pattern
            id={patternId}
            width="7"
            height="7"
            patternTransform="rotate(45 0 0)"
            patternUnits="userSpaceOnUse"
          >
            <line x1="0" y1="0" x2="0" y2="7" stroke={pal.ink} strokeWidth="2" strokeLinecap="round" />
            {hatch === "cross" && (
              <line x1="0" y1="0" x2="7" y2="0" stroke={pal.ink} strokeWidth="1.8" strokeLinecap="round" />
            )}
          </pattern>
        </defs>
        <g>
          <rect
            x={inset}
            y={inset + depth}
            width={boxW}
            height={boxH}
            rx={rx}
            ry={rx}
            fill={pal.shadowBg}
          />
          <rect
            x={inset}
            y={inset + depth}
            width={boxW}
            height={boxH}
            rx={rx}
            ry={rx}
            fill={`url(#${patternId})`}
          />
          <rect
            x={inset}
            y={inset + depth}
            width={boxW}
            height={boxH}
            rx={rx}
            ry={rx}
            fill="none"
            stroke={pal.ink}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />

          <g
            style={{
              transform: `translateY(${shiftY}px)`,
              transition: pressed
                ? "transform 55ms cubic-bezier(0.2, 0, 0.2, 1)"
                : "transform 240ms var(--ac-spring)",
            }}
            className="group-hover:-translate-y-[1.5px]"
          >
            <rect
              x={inset}
              y={inset}
              width={boxW}
              height={boxH}
              rx={rx}
              ry={rx}
              fill={pal.face}
              stroke={pal.ink}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d={`M ${glintX} ${glintY + 3.5} Q ${glintX + 2.5} ${glintY}, ${glintEndX} ${glintY}`}
              fill="none"
              stroke={pal.glint}
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <circle cx={glintDotX} cy={glintY} r="1.7" fill={pal.glint} />
          </g>
        </g>
      </svg>

      {/* Never apply SVG displacement filters to text so Rubik Doodle Shadow stays crisp */}
      <span
        style={{
          color: pal.text,
          transform: `translateY(${shiftY}px)`,
          transition: pressed
            ? "transform 55ms cubic-bezier(0.2, 0, 0.2, 1)"
            : "transform 240ms var(--ac-spring)",
        }}
        className="font-doodle pointer-events-none relative z-10 inline-flex items-center justify-center gap-2 whitespace-nowrap text-[15px] uppercase tracking-[0.04em] group-hover:-translate-y-[1.5px]"
      >
        {children}
      </span>
    </button>
  );
}
