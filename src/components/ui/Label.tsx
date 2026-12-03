import { cn } from "@/lib/cn";

/**
 * The readout — the site's one signature detail. A short cyan tick, a mono
 * figure and a sentence-case label. It opens every chapter and marks the
 * current pipeline stage, and appears nowhere else.
 */
export function SectionLabel({
  index,
  children,
  className,
}: {
  index?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mono-label flex items-center gap-2.5", className)}>
      <span aria-hidden="true" className="h-px w-4 shrink-0 bg-signal" />
      {index && <span className="text-signal">{index}</span>}
      <span>{children}</span>
    </div>
  );
}

/** Quiet mono tag for technology families and focus areas. One style only. */
export function Tag({
  children,
}: {
  children: React.ReactNode;
  /** Kept for call-site compatibility; every tag is the same quiet surface. */
  tone?: "default" | "signal";
}) {
  return (
    <span className="inline-flex items-center rounded-md border border-line-2 bg-surface-2 px-2 py-1 font-mono text-[length:var(--text-mono-xs)] leading-4 text-ink-2">
      {children}
    </span>
  );
}

/** Ownership as quiet mono text with a small dot, not a coloured pill. */
export function OwnershipBadge({
  ownership,
  note,
}: {
  ownership: string;
  note?: string;
}) {
  return (
    <span className="mono-meta inline-flex flex-wrap items-center gap-x-3 gap-y-1">
      <span className="inline-flex items-center gap-2 text-ink-2">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-ink-3" />
        {ownership}
      </span>
      {note && <span>{note}</span>}
    </span>
  );
}
