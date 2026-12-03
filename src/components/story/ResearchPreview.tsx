import Link from "next/link";
import { ArrowGlyph } from "@/components/ui/Button";
import { RevealGroup, RevealItem } from "@/components/ui/Reveal";
import { labNotes } from "@/content/research";
import ChapterHeading from "./ChapterHeading";

/** A glance at the engineering notes: titles only, the notes live on /research. */
export default function ResearchPreview() {
  return (
    <section id="research" data-chapter="Research" aria-labelledby="research-title" className="shell py-24 sm:py-32">
      <ChapterHeading
        index="09"
        label="Research & Engineering"
        id="research-title"
        title="Questions worked through, honestly"
        link={{ href: "/research", label: "All notes" }}
      />
      <RevealGroup as="ul" className="mt-12 grid gap-px overflow-hidden rounded-card border border-line bg-line shadow-card md:grid-cols-3">
        {labNotes.slice(0, 3).map((note) => (
          <RevealItem as="li" key={note.index}>
            <Link
              href={`/research#note-${note.index}`}
              className="group flex h-full flex-col bg-surface p-6 transition-colors duration-150 ease-[var(--ease)] hover:bg-surface-2 focus-visible:-outline-offset-4"
            >
              <span className="flex items-center justify-between gap-3">
                <span className="mono-label">{note.category}</span>
                <span className="mono-label">{note.index}</span>
              </span>
              <span className="mt-5 block text-[length:var(--text-fluid-lg)] font-medium text-balance text-ink">
                {note.title}
              </span>
              <span className="mt-auto inline-flex items-center gap-2 pt-8 text-sm font-medium text-ink-2 transition-colors duration-150 ease-[var(--ease)] group-hover:text-ink">
                Read the note
                <ArrowGlyph />
              </span>
            </Link>
          </RevealItem>
        ))}
      </RevealGroup>
    </section>
  );
}
