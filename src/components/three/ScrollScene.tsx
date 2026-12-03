"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useMotionValueEvent, useScroll } from "motion/react";
import { SectionLabel } from "@/components/ui/Label";
import { ArrowGlyph } from "@/components/ui/Button";
import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/cn";
import SceneCanvas from "./SceneCanvas";
import type { SceneKey } from "./scenes";

export type Beat = {
  /** Progress at which this beat becomes the current one (0..1). */
  at: number;
  title: string;
  line: string;
};

/**
 * A pinned, scroll-scrubbed chapter in the Apple pattern: the section is
 * taller than the viewport, its frame sticks for the duration, and the scene
 * on the right moves with the scrollbar while the copy on the left advances
 * beat by beat. Nothing hijacks the scroll — the wheel still moves the page
 * at its normal speed; the frame simply stays in view for ~1.8 screens.
 *
 * On phones and short viewports nothing pins: the scene sits above the beats
 * as a normal block and rests at its final state (`idle`).
 */
export default function ScrollScene({
  id,
  chapter,
  index,
  label,
  title,
  beats,
  sceneKey,
  fallback,
  sceneLabel,
  link,
  screens = 1.8,
  verdict,
}: {
  id: string;
  chapter: string;
  index: string;
  label: string;
  title: string;
  beats: Beat[];
  sceneKey: SceneKey;
  fallback: ReactNode;
  sceneLabel: string;
  link?: { href: string; label: string };
  /** How many viewport heights the frame stays pinned for. */
  screens?: number;
  /** Optional closing line that appears at the end, set in the verdict colour. */
  verdict?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const [done, setDone] = useState(false);
  const [pinned, setPinned] = useState(false);

  // Pinning only on wide, tall-enough viewports; everywhere else the scene idles.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 64rem) and (min-height: 40rem)");
    const apply = () => setPinned(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    progress.current = v;
    let i = 0;
    beats.forEach((b, k) => {
      if (v >= b.at) i = k;
    });
    setActive(i);
    setDone(v > 0.92);
  });

  const idle = !pinned;

  return (
    <section
      ref={ref}
      id={id}
      data-chapter={chapter}
      aria-labelledby={`${id}-title`}
      className="relative"
      style={pinned ? { height: `${Math.round(screens * 100 + 100)}svh` } : undefined}
    >
      <div className={cn(pinned && "sticky top-0 flex h-[100svh] items-center")}>
        <div className={cn("shell w-full", pinned ? "pt-[4.5rem] pb-4" : "py-24 sm:py-32")}>
          <div className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <div className={cn("order-2 lg:order-1")}>
              <SectionLabel index={index}>{label}</SectionLabel>
              <h2 id={`${id}-title`} className="mt-4 max-w-xl text-[length:var(--text-display-sm)] font-medium text-balance text-ink">
                {title}
              </h2>

              <ol className={cn("border-b border-line", pinned ? "mt-6" : "mt-8")}>
                {beats.map((beat, i) => {
                  const on = !pinned || i === active;
                  return (
                    <li
                      key={beat.title}
                      aria-current={pinned && i === active ? "step" : undefined}
                      className={cn(
                        "grid grid-cols-[2rem_1fr] gap-x-2 border-t border-line transition-colors duration-300 ease-[var(--ease)]",
                        pinned ? "py-3" : "py-4",
                      )}
                    >
                      <span className={cn("mono-label pt-1 transition-colors duration-300", on ? "text-signal" : "text-ink-4")}>
                        0{i + 1}
                      </span>
                      <div>
                        <p className={cn("text-[length:var(--text-fluid-lg)] font-medium transition-colors duration-300", on ? "text-ink" : "text-ink-3")}>
                          {beat.title}
                        </p>
                        {/* While pinned only the current beat shows its line, so any
                            number of beats fits the frame; the rows animate open. */}
                        <div
                          className={cn(
                            "grid transition-[grid-template-rows] duration-300 ease-[var(--ease)]",
                            on ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                          )}
                        >
                          <p
                            className={cn(
                              "overflow-hidden text-[0.9375rem] leading-relaxed text-ink-2 transition-opacity duration-300",
                              on ? "mt-1 opacity-100" : "opacity-0",
                            )}
                          >
                            {beat.line}
                          </p>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>

              {verdict && (
                <p
                  aria-live="polite"
                  className={cn(
                    "mono-meta mt-5 flex items-center gap-2 transition-opacity duration-300 ease-[var(--ease)]",
                    done || !pinned ? "opacity-100" : "opacity-0",
                  )}
                >
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-verdict" />
                  <span className="text-verdict">{verdict}</span>
                </p>
              )}

              {link && (
                <Link
                  href={link.href}
                  className="group mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-ink-2 transition-colors duration-150 ease-[var(--ease)] hover:text-ink"
                >
                  {link.label}
                  <ArrowGlyph />
                </Link>
              )}
            </div>

            <div className="order-1 lg:order-2">
              <SceneCanvas
                sceneKey={sceneKey}
                progress={progress}
                idle={idle}
                reduced={reduced}
                fallback={fallback}
                label={sceneLabel}
                className="aspect-[4/3] w-full overflow-hidden rounded-panel border border-line bg-void-2 shadow-card lg:aspect-[5/4]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
