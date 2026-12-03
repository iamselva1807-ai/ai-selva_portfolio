import Link from "next/link";
import Portrait from "@/components/visual/Portrait";
import { SectionLabel } from "@/components/ui/Label";
import { ArrowGlyph } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";

/**
 * Three working principles, condensed from "How I work" on /about. Short by
 * design: this chapter previews the approach and links onward rather than
 * restating it.
 */
const BEATS = [
  {
    title: "Start from the decision",
    line: "Before anything is trained: what happens when the system says yes, and what happens when it says no?",
  },
  {
    title: "Evaluate honestly",
    line: "Clean preprocessing, honest validation, calibrated thresholds — the operating point is a risk decision.",
  },
  {
    title: "Ship the whole system",
    line: "ONNX inference, FastAPI services, Docker. A model that only lives in a notebook hasn't solved anything yet.",
  },
];

/** A plain two-column chapter: the principles as a hairline list, the portrait beside them. */
export default function PhilosophyChapter() {
  return (
    <section id="philosophy" data-chapter="How I work" aria-labelledby="philosophy-title" className="shell py-24 sm:py-32">
      <Reveal>
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div>
            <SectionLabel index="01">How I work</SectionLabel>
            <h2 id="philosophy-title" className="mt-4 max-w-xl text-[length:var(--text-display-sm)] font-medium text-balance text-ink">
              I start from the decision, not the model
            </h2>

            <ol className="mt-10 border-b border-line">
              {BEATS.map((beat, i) => (
                <li key={beat.title} className="grid grid-cols-[2rem_1fr] gap-x-2 border-t border-line py-5">
                  <span className="mono-label pt-1 text-signal">0{i + 1}</span>
                  <div>
                    <p className="text-[length:var(--text-fluid-lg)] font-medium text-ink">{beat.title}</p>
                    <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-2">{beat.line}</p>
                  </div>
                </li>
              ))}
            </ol>

            <Link
              href="/about"
              className="group mt-8 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-ink-2 transition-colors duration-150 ease-[var(--ease)] hover:text-ink"
            >
              More about how I work
              <ArrowGlyph />
            </Link>
          </div>

          <div className="mx-auto w-full max-w-[26rem]">
            <Portrait rounded="arch" sizes="(max-width: 1024px) 60vw, 420px" className="aspect-[4/5] w-full" />
          </div>
        </div>
      </Reveal>
    </section>
  );
}
