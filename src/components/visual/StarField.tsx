"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/lib/motion";

type Star = {
  x: number; // normalized 0..1
  y: number;
  z: number; // depth 0 (far) .. 1 (near) — drives parallax and size
  r: number;
  alpha: number;
  twinkleSpeed: number;
  twinklePhase: number;
  hue: "white" | "cyan";
};

const TINT: Record<Star["hue"], string> = {
  white: "245, 247, 250",
  cyan: "126, 220, 240",
};

/**
 * A quiet star field rendered on a single canvas, for the hero only.
 *
 * Three depth layers of stars drawn in one pass, so the page never pays for
 * hundreds of DOM nodes. They twinkle gently and shift with the pointer, in
 * step with the black hole's own pointer response. Nothing else happens.
 *
 * It renders a single static frame when the visitor prefers reduced motion,
 * drops density sharply on small screens, and suspends its loop whenever the
 * tab is hidden or the canvas scrolls out of view.
 */
export default function StarField({
  density = 1,
  interactive = true,
  className = "",
}: {
  density?: number;
  interactive?: boolean;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;

    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const narrow = window.innerWidth < 768;

    // Density is deliberately conservative on phones: the field should read
    // as atmosphere, never as a battery drain.
    const starCount = Math.round((narrow ? 90 : 230) * density);

    const stars: Star[] = [];
    for (let i = 0; i < starCount; i++) {
      const z = Math.pow(Math.random(), 1.7); // bias toward far layers
      stars.push({
        x: Math.random(),
        y: Math.random(),
        z,
        r: 0.35 + z * 1.25,
        alpha: 0.18 + z * 0.62,
        twinkleSpeed: 0.0006 + Math.random() * 0.0016,
        twinklePhase: Math.random() * Math.PI * 2,
        // A faint cyan minority (≤ 6%); everything else is white.
        hue: Math.random() > 0.94 ? "cyan" : "white",
      });
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    // Pointer parallax, smoothed toward the target so motion never snaps.
    let targetPx = 0;
    let targetPy = 0;
    let px = 0;
    let py = 0;

    const onPointer = (e: PointerEvent) => {
      targetPx = (e.clientX / window.innerWidth - 0.5) * 2;
      targetPy = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const allowPointer = interactive && !coarse && !reduced;
    if (allowPointer) window.addEventListener("pointermove", onPointer, { passive: true });

    const drawStar = (s: Star, t: number, ox: number, oy: number) => {
      const depthShift = 0.4 + s.z * 1.6;
      const x = s.x * width + ox * depthShift * 16;
      const y = s.y * height + oy * depthShift * 10;
      if (x < -6 || x > width + 6 || y < -6 || y > height + 6) return;

      const twinkle = reduced
        ? 1
        : 0.72 + 0.28 * Math.sin(t * s.twinkleSpeed + s.twinklePhase);

      ctx.beginPath();
      ctx.arc(x, y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${TINT[s.hue]}, ${(s.alpha * twinkle).toFixed(3)})`;
      ctx.fill();
    };

    const render = (t: number) => {
      ctx.clearRect(0, 0, width, height);
      px += (targetPx - px) * 0.035;
      py += (targetPy - py) * 0.035;
      for (const s of stars) drawStar(s, t, px, py);
    };

    let raf = 0;
    let last = 0;
    let elapsed = 0;
    let running = true;

    const loop = (now: number) => {
      if (!running) return;
      // Clamp dt so a backgrounded tab doesn't fast-forward the field.
      const dt = last ? Math.min(now - last, 48) : 16;
      last = now;
      elapsed += dt;
      render(elapsed);
      raf = requestAnimationFrame(loop);
    };

    if (reduced) {
      // One composed frame, then stop. No loop, no battery cost.
      render(0);
    } else {
      raf = requestAnimationFrame(loop);
    }

    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };
    const start = () => {
      if (running || reduced) return;
      running = true;
      last = 0;
      raf = requestAnimationFrame(loop);
    };

    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);

    // Suspend entirely once the field scrolls away.
    const io = new IntersectionObserver(
      ([entry]) => (entry.isIntersecting ? start() : stop()),
      { rootMargin: "120px" },
    );
    io.observe(canvas);

    let resizeTimer: ReturnType<typeof setTimeout>;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resize();
        if (reduced) render(0);
      }, 140);
    };
    window.addEventListener("resize", onResize);

    return () => {
      stop();
      io.disconnect();
      clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      if (allowPointer) window.removeEventListener("pointermove", onPointer);
    };
  }, [density, interactive, reduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
