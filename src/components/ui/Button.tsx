"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost";

// Hover is a surface change, press is a tiny scale down. Only colour,
// background, border and transform transition — never everything.
const base =
  "group inline-flex min-h-11 items-center justify-center gap-2 rounded-control px-5 text-[0.9375rem] font-medium transition-[color,background-color,border-color,transform] duration-150 ease-[var(--ease)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-signal";

const variants: Record<Variant, string> = {
  // On a dark page the primary action is an off-white from the ramp with
  // dark text; the accent stays free for the readout and the moments.
  primary: "bg-ink text-void hover:bg-white",
  secondary:
    "border border-line-2 bg-surface-2 text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] hover:border-line-bright hover:bg-surface-3",
  ghost: "text-ink-2 hover:text-ink",
};

export function CTA({
  href,
  children,
  variant = "primary",
  className,
  external,
  download,
  onClick,
  ariaLabel,
}: {
  href: string;
  children: ReactNode;
  variant?: Variant;
  className?: string;
  external?: boolean;
  download?: boolean;
  onClick?: (e: React.MouseEvent) => void;
  ariaLabel?: string;
}) {
  const cls = cn(base, variants[variant], className);

  if (external || href.startsWith("mailto:") || href.startsWith("http") || download) {
    return (
      <a
        href={href}
        className={cls}
        aria-label={ariaLabel}
        onClick={onClick}
        {...(download ? { download: "" } : {})}
        {...(href.startsWith("http")
          ? { target: "_blank", rel: "noreferrer noopener" }
          : {})}
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={cls} aria-label={ariaLabel} onClick={onClick}>
      {children}
    </Link>
  );
}

/** Inline arrow on every onward link. Nudges two pixels on hover, no more. */
export function ArrowGlyph({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className={cn(
        "size-4 transition-transform duration-150 ease-[var(--ease)] group-hover:translate-x-0.5",
        className,
      )}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2.5 8h11M9 3.5 13.5 8 9 12.5" />
    </svg>
  );
}
