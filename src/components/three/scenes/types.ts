import type { RefObject } from "react";

/**
 * Every scroll-scrubbed scene receives the same three inputs.
 *
 * - `progress` — 0 at the moment the section pins, 1 when it releases. Read it
 *   inside `useFrame` (`progress.current`), never during render: it changes
 *   on every scroll event and must not trigger React re-renders.
 * - `idle` — true when the section is not pinned (phones, short viewports).
 *   The scene should then rest at its final state with at most one slow,
 *   subtle motion, instead of waiting for a scrub that never comes.
 * - `reduced` — the visitor prefers reduced motion. Draw the final state, no
 *   continuous motion at all.
 */
export type SceneProps = {
  progress: RefObject<number>;
  idle: boolean;
  reduced: boolean;
};

/** Palette as linear-ish hex for materials. Mirrors globals.css. */
export const SCENE_COLORS = {
  ink: "#eef0f5",
  ink2: "#a3a9b8",
  ink3: "#7a8296",
  line: "#303546",
  signal: "#35c8e8",
  signalBright: "#7ddcf0",
  signalDeep: "#14758c",
  verdict: "#f0a63a",
  verdictBright: "#f7c468",
  void: "#0a0c12",
} as const;

/** Smoothstep remap of a progress window to 0..1. */
export function window01(p: number, from: number, to: number): number {
  const t = Math.min(1, Math.max(0, (p - from) / (to - from)));
  return t * t * (3 - 2 * t);
}
