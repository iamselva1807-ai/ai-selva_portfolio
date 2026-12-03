import { useSyncExternalStore } from "react";
import type { Variants } from "motion/react";

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(REDUCED_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/**
 * Tracks the user's reduced-motion preference reactively.
 *
 * useSyncExternalStore rather than useState + useEffect: it reads the media
 * query during render instead of after mount, so there is no first paint at the
 * wrong setting and no cascading re-render. The server snapshot is `false`,
 * which matches the markup the server produces.
 */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(REDUCED_QUERY).matches,
    () => false,
  );
}

/** The one easing curve, shared with --ease in globals.css. */
const EASE = [0.22, 1, 0.36, 1] as const;

/** One short fade and rise of 8px. Content is never unreadable while it enters. */
export const rise: Variants = {
  hidden: { opacity: 0, y: 8 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: EASE },
  },
};

export const fade: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.4, ease: EASE } },
};

/** Parent that staggers its children, 50ms apart. */
export function stagger(delayChildren = 0, staggerChildren = 0.05): Variants {
  return {
    hidden: {},
    show: {
      transition: { delayChildren, staggerChildren },
    },
  };
}

/**
 * Shared viewport config: animate once. Only the bottom edge is inset — insetting
 * the top too left content near the top of the viewport unrevealed after a jump.
 */
export const inView = { once: true, margin: "0px 0px -8% 0px" } as const;
