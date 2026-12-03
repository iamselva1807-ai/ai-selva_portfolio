"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Tag } from "@/components/ui/Label";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "@/lib/motion";
import type { LabNote } from "@/content/types";

const ALL = "All";

/** The three framed parts every note is written in. Order is the argument. */
const PARTS = [
  { key: "Q", label: "Question", field: "question" },
  { key: "A", label: "Approach", field: "approach" },
  { key: "L", label: "Learning", field: "learning" },
] as const;

/**
 * The filterable notebook. Client-side only because of the category filter —
 * everything it renders is passed down from the server page.
 */
export default function LabNotes({
  notes,
  categories,
}: {
  notes: LabNote[];
  categories: string[];
}) {
  const [active, setActive] = useState<string>(ALL);
  const reduced = useReducedMotion();

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const note of notes) {
      map.set(note.category, (map.get(note.category) ?? 0) + 1);
    }
    return map;
  }, [notes]);

  const visible = useMemo(
    () => (active === ALL ? notes : notes.filter((n) => n.category === active)),
    [notes, active],
  );

  const filters = [ALL, ...categories];

  const transition = reduced
    ? { duration: 0 }
    : { duration: 0.2, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <div>
      {/* ---------------- Filter bar ---------------- */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
        <div
          role="group"
          aria-label="Filter lab notes by category"
          className="flex flex-wrap gap-2"
        >
          {filters.map((category) => {
            const isActive = category === active;
            const count =
              category === ALL ? notes.length : (counts.get(category) ?? 0);
            return (
              <button
                key={category}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActive(category)}
                className={cn(
                  "inline-flex min-h-11 items-center gap-2 rounded-control border px-4 font-mono text-[length:var(--text-mono-xs)] transition-colors duration-150 ease-[var(--ease)]",
                  isActive
                    ? "border-line-bright bg-surface-3 text-ink"
                    : "border-line-2 bg-surface-2 text-ink-2 hover:border-line-bright hover:text-ink",
                )}
              >
                {category}
                <span className="tabular-nums text-ink-3">{count}</span>
              </button>
            );
          })}
        </div>

        <p
          aria-hidden="true"
          className="mono-meta shrink-0 sm:pt-3"
        >
          {visible.length} / {notes.length} notes
        </p>
      </div>

      {/* Result count, announced rather than only shown */}
      <p role="status" aria-live="polite" className="sr-only">
        {active === ALL
          ? `Showing all ${notes.length} lab notes.`
          : `Showing ${visible.length} of ${notes.length} lab notes in ${active}.`}
      </p>

      {/* ---------------- Notes ---------------- */}
      <ol className="mt-9 space-y-5 sm:mt-12">
        <AnimatePresence initial={false} mode="popLayout">
          {visible.map((note) => {
            const headingId = `lab-note-${note.index}`;
            const applied = note.status.toLowerCase().includes("production");

            return (
              <motion.li
                key={note.index}
                id={`note-${note.index}`}
                data-reveal=""
                layout={!reduced}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={transition}
              >
                <article
                  aria-labelledby={headingId}
                  className="rounded-card border border-line bg-surface shadow-card transition-colors duration-150 ease-[var(--ease)] hover:border-line-bright"
                >
                  <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[13rem_1fr] lg:gap-10">
                    {/* Rail: the quiet metadata column */}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 lg:block lg:self-start lg:border-r lg:border-line lg:pr-8">
                      <span className="font-mono text-[length:var(--text-fluid-xl)] leading-none tabular-nums text-ink-3">
                        {note.index}
                      </span>

                      <span className="lg:mt-4 lg:block">
                        <Tag>{note.category}</Tag>
                      </span>

                      <span className="mono-meta inline-flex items-center gap-2 lg:mt-4 lg:flex">
                        <span
                          aria-hidden="true"
                          className={cn(
                            "size-1.5 shrink-0 rounded-full",
                            applied ? "bg-ink-3" : "border border-ink-3",
                          )}
                        />
                        {note.status}
                      </span>

                      {note.companyWork && (
                        <span className="mono-meta inline-flex items-center gap-2 lg:mt-2 lg:flex">
                          <span
                            aria-hidden="true"
                            className="size-1.5 shrink-0 rounded-full bg-ink-3"
                          />
                          Company work
                        </span>
                      )}
                    </div>

                    {/* Body: title, then the three framed parts */}
                    <div className="min-w-0">
                      <h3
                        id={headingId}
                        className="text-[length:var(--text-fluid-xl)] font-medium text-ink"
                      >
                        {note.title}
                      </h3>

                      <dl className="mt-6 grid gap-px overflow-hidden rounded-control border border-line bg-line">
                        {PARTS.map((part) => {
                          const isLearning = part.key === "L";
                          return (
                            <div
                              key={part.key}
                              className={cn(
                                "p-5",
                                isLearning ? "bg-surface-2" : "bg-surface",
                              )}
                            >
                              <dt className="flex items-center gap-2">
                                <span
                                  aria-hidden="true"
                                  className={cn(
                                    "grid size-5 shrink-0 place-items-center rounded-md border border-line-2 font-mono text-[length:var(--text-mono-xs)] leading-none",
                                    isLearning ? "text-ink" : "text-ink-3",
                                  )}
                                >
                                  {part.key}
                                </span>
                                <span
                                  className={cn("mono-label", isLearning && "text-ink-2")}
                                >
                                  {part.label}
                                </span>
                              </dt>
                              <dd
                                className={cn(
                                  "mt-3 text-[0.9375rem] leading-relaxed",
                                  isLearning ? "text-ink" : "text-ink-2",
                                )}
                              >
                                {note[part.field]}
                              </dd>
                            </div>
                          );
                        })}
                      </dl>

                      <ul
                        aria-label={`Tags for ${note.title}`}
                        className="mt-5 flex flex-wrap gap-2"
                      >
                        {note.tags.map((tag) => (
                          <li key={tag}>
                            <Tag>{tag}</Tag>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </article>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ol>
    </div>
  );
}
