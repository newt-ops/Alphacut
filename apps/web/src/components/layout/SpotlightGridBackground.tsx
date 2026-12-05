"use client";

import { useEffect, useRef } from "react";

const PALETTES = {
  cream: {
    bg: "#FAF0E4",
    faintGrid: "rgba(62, 27, 17, 0.018)",
    lineCoreRgb: "62, 27, 17",
    lineMidRgb: "184, 115, 51",
    lineCoreAlpha: 0.36,
    lineMidAlpha: 0.22,
    ambientRgb: "184, 115, 51",
    ambientAlpha: 0.055,
    activeCellFill: "rgba(184, 115, 51, 0.08)",
    activeCellStroke: "rgba(62, 27, 17, 0.38)",
    rippleRgb: "184, 115, 51",
  },
  dark: {
    bg: "#121316",
    faintGrid: "rgba(250, 240, 228, 0.015)",
    lineCoreRgb: "250, 240, 228",
    lineMidRgb: "217, 138, 60",
    lineCoreAlpha: 0.34,
    lineMidAlpha: 0.2,
    ambientRgb: "217, 138, 60",
    ambientAlpha: 0.048,
    activeCellFill: "rgba(217, 138, 60, 0.065)",
    activeCellStroke: "rgba(250, 240, 228, 0.32)",
    rippleRgb: "217, 138, 60",
  },
} as const;

const CELL_SIZE = 64;
const SPOTLIGHT_RADIUS = 240;
const PARALLAX_FACTOR = 0.12;

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

/** Full-viewport interactive Spotlight Focus Grid canvas syncing with Studio Cream & Dark Editing Suite. */
export function SpotlightGridBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let currentTheme: "cream" | "dark" =
      document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "cream";
    let activePal = PALETTES[currentTheme];

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const cursor = {
      liveX: width * 0.5,
      liveY: height * 0.5,
      spotX: width * 0.5,
      spotY: height * 0.5,
      hasMoved: false,
    };

    let targetScrollY = window.scrollY || 0;
    let currentScrollY = targetScrollY;
    const ripples: Ripple[] = [];
    let rafId = 0;

    function resizeCanvas() {
      if (!canvas || !ctx) return;
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (!cursor.hasMoved) {
        cursor.liveX = width * 0.5;
        cursor.liveY = height * 0.5;
        cursor.spotX = width * 0.5;
        cursor.spotY = height * 0.5;
      }
    }

    function updatePointer(clientX: number, clientY: number) {
      if (!cursor.hasMoved) {
        cursor.spotX = clientX;
        cursor.spotY = clientY;
      }
      cursor.liveX = clientX;
      cursor.liveY = clientY;
      cursor.hasMoved = true;
    }

    function spawnRipple(clientX: number, clientY: number) {
      if (prefersReducedMotion) return;
      ripples.push({
        x: clientX,
        y: clientY,
        radius: 8,
        maxRadius: SPOTLIGHT_RADIUS * 1.12,
        alpha: 0.45,
      });
    }

    const onMouseMove = (e: MouseEvent) => updatePointer(e.clientX, e.clientY);
    const onMouseDown = (e: MouseEvent) => {
      updatePointer(e.clientX, e.clientY);
      spawnRipple(e.clientX, e.clientY);
    };
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches[0]) {
        updatePointer(e.touches[0].clientX, e.touches[0].clientY);
        spawnRipple(e.touches[0].clientX, e.touches[0].clientY);
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) updatePointer(e.touches[0].clientX, e.touches[0].clientY);
    };
    const onScroll = () => {
      targetScrollY = window.scrollY || 0;
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mousedown", onMouseDown, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", resizeCanvas);

    const observer =
      typeof MutationObserver !== "undefined"
        ? new MutationObserver(() => {
            const attr = document.documentElement.getAttribute("data-theme");
            const next: "cream" | "dark" = attr === "dark" ? "dark" : "cream";
            if (next !== currentTheme) {
              currentTheme = next;
              activePal = PALETTES[next];
            }
          })
        : null;

    observer?.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    resizeCanvas();

    function renderFrame(now: number) {
      rafId = window.requestAnimationFrame(renderFrame);
      if (!ctx) return;

      const pal = activePal;

      currentScrollY += (targetScrollY - currentScrollY) * 0.14;
      const scrollShiftY = -(currentScrollY * PARALLAX_FACTOR);
      const offsetY = ((scrollShiftY % CELL_SIZE) + CELL_SIZE) % CELL_SIZE;

      if (!cursor.hasMoved && !prefersReducedMotion) {
        const t = now * 0.00055;
        cursor.liveX = width * 0.5 + Math.cos(t) * Math.min(90, width * 0.12);
        cursor.liveY = height * 0.5 + Math.sin(t * 1.25) * Math.min(65, height * 0.1);
      }

      const spotLerp = prefersReducedMotion ? 1 : 0.14;
      cursor.spotX += (cursor.liveX - cursor.spotX) * spotLerp;
      cursor.spotY += (cursor.liveY - cursor.spotY) * spotLerp;

      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, width, height);

      ctx.beginPath();
      ctx.strokeStyle = pal.faintGrid;
      ctx.lineWidth = 1;
      for (let x = 0; x <= width; x += CELL_SIZE) {
        const px = Math.round(x) + 0.5;
        ctx.moveTo(px, 0);
        ctx.lineTo(px, height);
      }
      for (let y = offsetY; y <= height; y += CELL_SIZE) {
        const py = Math.round(y) + 0.5;
        ctx.moveTo(0, py);
        ctx.lineTo(width, py);
      }
      ctx.stroke();

      ctx.save();
      ctx.beginPath();
      ctx.arc(cursor.spotX, cursor.spotY, SPOTLIGHT_RADIUS, 0, Math.PI * 2);
      ctx.clip();

      const ambientGrad = ctx.createRadialGradient(
        cursor.spotX,
        cursor.spotY,
        0,
        cursor.spotX,
        cursor.spotY,
        SPOTLIGHT_RADIUS,
      );
      ambientGrad.addColorStop(0, `rgba(${pal.ambientRgb}, ${pal.ambientAlpha})`);
      ambientGrad.addColorStop(
        0.65,
        `rgba(${pal.ambientRgb}, ${(pal.ambientAlpha * 0.4).toFixed(4)})`,
      );
      ambientGrad.addColorStop(1, `rgba(${pal.ambientRgb}, 0)`);

      ctx.fillStyle = ambientGrad;
      ctx.fillRect(
        cursor.spotX - SPOTLIGHT_RADIUS,
        cursor.spotY - SPOTLIGHT_RADIUS,
        SPOTLIGHT_RADIUS * 2,
        SPOTLIGHT_RADIUS * 2,
      );

      const activeCol = Math.floor(cursor.liveX / CELL_SIZE);
      const activeRow = Math.floor((cursor.liveY - offsetY) / CELL_SIZE);
      const cellX = Math.round(activeCol * CELL_SIZE);
      const cellY = Math.round(activeRow * CELL_SIZE + offsetY);

      ctx.fillStyle = pal.activeCellFill;
      ctx.fillRect(cellX + 1, cellY + 1, CELL_SIZE - 1, CELL_SIZE - 1);

      const gridStrokeGrad = ctx.createRadialGradient(
        cursor.spotX,
        cursor.spotY,
        CELL_SIZE * 0.35,
        cursor.spotX,
        cursor.spotY,
        SPOTLIGHT_RADIUS,
      );
      gridStrokeGrad.addColorStop(0, `rgba(${pal.lineCoreRgb}, ${pal.lineCoreAlpha})`);
      gridStrokeGrad.addColorStop(0.55, `rgba(${pal.lineMidRgb}, ${pal.lineMidAlpha})`);
      gridStrokeGrad.addColorStop(1, `rgba(${pal.lineCoreRgb}, 0)`);

      const minX = Math.floor((cursor.spotX - SPOTLIGHT_RADIUS) / CELL_SIZE) * CELL_SIZE;
      const maxX = Math.ceil((cursor.spotX + SPOTLIGHT_RADIUS) / CELL_SIZE) * CELL_SIZE;
      const minY =
        Math.floor((cursor.spotY - SPOTLIGHT_RADIUS - offsetY) / CELL_SIZE) * CELL_SIZE + offsetY;
      const maxY =
        Math.ceil((cursor.spotY + SPOTLIGHT_RADIUS - offsetY) / CELL_SIZE) * CELL_SIZE + offsetY;

      ctx.beginPath();
      ctx.strokeStyle = gridStrokeGrad;
      ctx.lineWidth = 1;
      for (let x = minX; x <= maxX; x += CELL_SIZE) {
        const px = Math.round(x) + 0.5;
        ctx.moveTo(px, minY);
        ctx.lineTo(px, maxY);
      }
      for (let y = minY; y <= maxY; y += CELL_SIZE) {
        const py = Math.round(y) + 0.5;
        ctx.moveTo(minX, py);
        ctx.lineTo(maxX, py);
      }
      ctx.stroke();

      ctx.strokeStyle = pal.activeCellStroke;
      ctx.lineWidth = 1;
      ctx.strokeRect(cellX + 0.5, cellY + 0.5, CELL_SIZE, CELL_SIZE);

      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        if (!rp) continue;
        rp.radius += (rp.maxRadius - rp.radius) * 0.075;
        rp.alpha *= 0.935;
        if (rp.alpha < 0.01) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${pal.rippleRgb}, ${rp.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }

      ctx.restore();
    }

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", resizeCanvas);
      observer?.disconnect();
    };
  }, []);

  return (
    <div
      id="ac-grid-bg-stage"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-screen w-screen overflow-hidden"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
