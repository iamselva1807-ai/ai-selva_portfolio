import { RevealGroup, RevealItem } from "@/components/ui/Reveal";
import { identity } from "@/content/identity";

/**
 * The recruiter's fast facts. Four tiles, no prose — this replaced a keyword
 * grid that restated the case studies.
 */
export default function Snapshot() {
  if (!identity.stats.length) return null;
  return (
    <section className="shell pt-4 pb-16 sm:pb-24" aria-label="At a glance">
      <RevealGroup className="grid gap-px overflow-hidden rounded-card border border-line bg-line shadow-card sm:grid-cols-2 lg:grid-cols-4">
        {identity.stats.map((stat) => (
          <RevealItem key={stat.label} className="bg-surface p-5">
            <p className="text-[length:var(--text-fluid-xl)] font-medium text-balance text-ink tabular-nums">
              {stat.value}
            </p>
            <p className="mt-2 text-sm leading-snug text-balance text-ink-3">
              {stat.label}
            </p>
          </RevealItem>
        ))}
      </RevealGroup>
    </section>
  );
}
