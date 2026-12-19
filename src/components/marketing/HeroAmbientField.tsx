"use client";

import { useCallback, useEffect, useRef } from "react";

type ShapeKind = "circle" | "card" | "bar";

type Shape = {
  kind: ShapeKind;
  x: number;
  y: number;
  w: number;
  h: number;
  hue: "blue" | "amber";
  phase: number;
  band: number;
  drift: number;
};

const SHAPES: Shape[] = [
  { kind: "circle", x: 0.12, y: 0.22, w: 0.14, h: 0.14, hue: "amber", phase: 0.2, band: 0.7, drift: 0.4 },
  { kind: "circle", x: 0.78, y: 0.18, w: 0.18, h: 0.18, hue: "blue", phase: 1.1, band: 1.3, drift: 0.25 },
  { kind: "card", x: 0.68, y: 0.55, w: 0.22, h: 0.14, hue: "blue", phase: 2.4, band: 0.9, drift: 0.55 },
  { kind: "card", x: 0.08, y: 0.62, w: 0.16, h: 0.11, hue: "amber", phase: 0.8, band: 1.6, drift: 0.35 },
  { kind: "bar", x: 0.42, y: 0.72, w: 0.018, h: 0.12, hue: "blue", phase: 0, band: 2.1, drift: 0.15 },
  { kind: "bar", x: 0.44, y: 0.7, w: 0.018, h: 0.1, hue: "blue", phase: 0.35, band: 2.4, drift: 0.18 },
  { kind: "bar", x: 0.46, y: 0.68, w: 0.018, h: 0.14, hue: "amber", phase: 0.7, band: 1.8, drift: 0.12 },
  { kind: "bar", x: 0.48, y: 0.71, w: 0.018, h: 0.09, hue: "blue", phase: 1.05, band: 2.7, drift: 0.2 },
  { kind: "bar", x: 0.5, y: 0.69, w: 0.018, h: 0.13, hue: "amber", phase: 1.4, band: 1.2, drift: 0.16 },
  { kind: "circle", x: 0.88, y: 0.75, w: 0.1, h: 0.1, hue: "amber", phase: 3.1, band: 0.6, drift: 0.5 },
  { kind: "card", x: 0.28, y: 0.12, w: 0.12, h: 0.08, hue: "blue", phase: 1.9, band: 1.1, drift: 0.3 },
  { kind: "circle", x: 0.52, y: 0.38, w: 0.08, h: 0.08, hue: "blue", phase: 2.8, band: 1.5, drift: 0.45 },
];

function shapeFill(hue: Shape["hue"], alpha: number): string {
  if (hue === "amber") return `rgba(232, 135, 43, ${alpha})`;
  return `rgba(39, 117, 202, ${alpha})`;
}

/** Lightweight 2D field: blurred blobs + EQ bars pulsing on synthetic bands (no mic). */
export function HeroAmbientField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef({ x: 0.5, y: 0.5, active: false });
  const reducedRef = useRef(false);
  const drawFrame = useCallback((ctx: CanvasRenderingContext2D, w: number, h: number, t: number) => {
    ctx.clearRect(0, 0, w, h);

  const px = pointerRef.current.active ? pointerRef.current.x : 0.5;
  const py = pointerRef.current.active ? pointerRef.current.y : 0.5;
  const parallax = reducedRef.current ? 0 : 1;

    for (const s of SHAPES) {
      const breath =
        0.55 +
        0.45 *
          Math.sin(t * s.band * 0.0018 + s.phase) *
          (0.7 + 0.3 * Math.sin(t * 0.0007 + s.drift));
      const eq =
        s.kind === "bar"
          ? 0.35 + 0.65 * Math.abs(Math.sin(t * s.band * 0.0022 + s.phase))
          : 1;

      const offX = (px - 0.5) * 0.04 * parallax * (s.drift + 0.5);
      const offY = (py - 0.5) * 0.03 * parallax * (s.drift + 0.5);
      const cx = (s.x + offX) * w;
      const cy = (s.y + offY) * h;
      const sw = s.w * w * breath;
      const sh = (s.kind === "bar" ? s.h * h * eq : s.h * h * breath);

      ctx.save();
      ctx.filter = "blur(42px)";
      ctx.globalAlpha = s.kind === "bar" ? 0.55 * eq : 0.38 * breath;

      ctx.fillStyle = shapeFill(s.hue, 1);

      if (s.kind === "circle") {
        ctx.beginPath();
        ctx.arc(cx, cy, sw * 0.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (s.kind === "card") {
        const rw = sw;
        const rh = sh;
        const r = Math.min(rw, rh) * 0.22;
        ctx.beginPath();
        ctx.roundRect(cx - rw / 2, cy - rh / 2, rw, rh, r);
        ctx.fill();
      } else {
        ctx.fillRect(cx - sw / 2, cy - sh / 2, sw, sh);
      }
      ctx.restore();
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedRef.current = mq.matches;
    const onMq = () => {
      reducedRef.current = mq.matches;
    };
    mq.addEventListener("change", onMq);

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let raf = 0;
    const start = performance.now();

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = parent.getBoundingClientRect();
      canvas.width = Math.floor(rect.width * dpr);
      canvas.height = Math.floor(rect.height * dpr);
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reducedRef.current) {
        drawFrame(ctx, rect.width, rect.height, 0);
      }
    };

    const onMove = (e: PointerEvent) => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      pointerRef.current = {
        x: (e.clientX - rect.left) / rect.width,
        y: (e.clientY - rect.top) / rect.height,
        active: true,
      };
    };
    const onLeave = () => {
      pointerRef.current.active = false;
    };

    const loop = (now: number) => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      if (!rect) return;
      const w = rect.width;
      const h = rect.height;
      drawFrame(ctx, w, h, now - start);
      raf = requestAnimationFrame(loop);
    };

    resize();
    window.addEventListener("resize", resize);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);

    if (!reducedRef.current) {
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      mq.removeEventListener("change", onMq);
    };
  }, [drawFrame]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-auto absolute inset-0 z-0 h-full w-full opacity-90"
      aria-hidden
    />
  );
}