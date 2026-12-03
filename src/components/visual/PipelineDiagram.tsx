"use client";

import { useState } from "react";
import {
  Activity, Binary, CalendarClock, Camera, ChartColumn, CircleDot, Database, Fingerprint, Gauge,
  GitCompareArrows, Inbox, ListChecks, MousePointerClick, ScanFace, ScanLine, ScanText, ShieldAlert,
  ShieldCheck, SlidersHorizontal, Sparkles, Table, Layers, Blend, Contrast, Focus, type LucideIcon,
} from "lucide-react";
import type { PipelineStep } from "@/content/types";
import { cn } from "@/lib/cn";

/** Pick a glyph from the stage name, so any case study's pipeline gets icons. */
const RULES: Array<[RegExp, LucideIcon]> = [
  [/encode/i, Layers],
  [/semantic/i, Focus],
  [/detail branch/i, ScanLine],
  [/alpha|matte/i, Contrast],
  [/composite/i, Blend],
  [/liveness/i, ShieldCheck],
  [/capture/i, Camera],
  [/detect|align/i, ScanFace],
  [/embed/i, Binary],
  [/calibrat|decision/i, Gauge],
  [/match/i, GitCompareArrows],
  [/intake/i, Inbox],
  [/scan prep|scan/i, ScanLine],
  [/extract/i, ScanText],
  [/cross-check|source/i, ListChecks],
  [/scor/i, SlidersHorizontal],
  [/risk/i, ShieldAlert],
  [/interaction/i, MousePointerClick],
  [/signal/i, Activity],
  [/feature/i, ChartColumn],
  [/profile/i, Fingerprint],
  [/retriev|schedul/i, CalendarClock],
  [/pars|prompt/i, Sparkles],
  [/schema|conform/i, Table],
  [/output|analysis/i, Database],
];
const iconFor = (label: string) => RULES.find(([re]) => re.test(label))?.[1] ?? CircleDot;

/**
 * The approach as a quiet flow. Desktop: a horizontal row of stages joined by
 * a static hairline; hovering or focusing a stage highlights it and its
 * explanation below. Every explanation is always visible — the interaction
 * adds emphasis, it never hides content.
 */
export default function PipelineDiagram({ steps }: { steps: PipelineStep[] }) {
  const [focus, setFocus] = useState<number | null>(null);
  const cols = steps.length;

  return (
    <div className="mt-10">
      {/* Diagram — decorative restatement of the list below, so hidden from AT. */}
      <div aria-hidden="true" className="relative hidden rounded-card border border-line bg-surface p-6 md:block">
        {/* The line sits at the centre of the 56px boxes: top padding 24 + 28. */}
        <div className="absolute top-13 right-[8%] left-[8%] h-px bg-line-2" />
        <ol className="relative grid gap-2" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
          {steps.map((s, i) => {
            const Icon = iconFor(s.label);
            const on = focus === null || focus === i;
            return (
              <li
                key={s.label}
                onPointerEnter={() => setFocus(i)}
                onPointerLeave={() => setFocus(null)}
                className="flex flex-col items-center text-center"
              >
                <span
                  className={cn(
                    "grid size-14 place-items-center rounded-control border transition-colors duration-150 ease-[var(--ease)]",
                    focus === i ? "border-line-bright bg-surface-2 text-ink" : "border-line-2 bg-surface text-ink-2",
                  )}
                >
                  <Icon className="size-[18px]" strokeWidth={1.5} />
                </span>
                <span className="mono-label mt-3">{String(i + 1).padStart(2, "0")}</span>
                <span className={cn("mt-1 text-sm font-medium leading-snug transition-colors duration-150 ease-[var(--ease)]", on ? "text-ink" : "text-ink-3")}>
                  {s.label}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      {/* The readable version: every stage and its explanation. */}
      <ol className="mt-6 grid gap-px overflow-hidden rounded-card border border-line bg-line md:grid-cols-2">
        {steps.map((s, i) => {
          const Icon = iconFor(s.label);
          return (
            <li
              key={s.label}
              tabIndex={0}
              onFocus={() => setFocus(i)}
              onBlur={() => setFocus(null)}
              onPointerEnter={() => setFocus(i)}
              onPointerLeave={() => setFocus(null)}
              className={cn(
                "flex gap-4 bg-surface p-6 transition-colors duration-150 ease-[var(--ease)] focus-visible:-outline-offset-4",
                focus === i && "bg-surface-2",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "grid size-10 shrink-0 place-items-center rounded-control border transition-colors duration-150 ease-[var(--ease)]",
                  focus === i ? "border-line-bright text-ink" : "border-line-2 text-ink-2",
                )}
              >
                <Icon className="size-4" strokeWidth={1.5} />
              </span>
              <span>
                <span className="mono-label">Stage {String(i + 1).padStart(2, "0")}</span>
                <span className="mt-1 block text-[length:var(--text-fluid-lg)] font-medium text-ink">{s.label}</span>
                <span className="mt-2 block text-sm leading-relaxed text-ink-2">{s.detail}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
