import type { Metadata } from "next";
import PageHeader from "@/components/shell/PageHeader";
import { SectionLabel, Tag } from "@/components/ui/Label";
import { Reveal } from "@/components/ui/Reveal";
import { roles } from "@/content/experience";
import { skillGroups } from "@/content/skills";
import { TechLogo, hasTechLogo } from "@/components/ui/Icons";
import { buildPageMetadata } from "@/content/metadata";

export const metadata: Metadata = buildPageMetadata({ route: "/experience" });

/** Shared section rhythm — identical to the case-study pages. */
function Section({
  index,
  label,
  title,
  id,
  children,
}: {
  index: string;
  label: string;
  title: string;
  id: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="border-t border-line py-16 sm:py-24">
      <Reveal>
        <SectionLabel index={index}>{label}</SectionLabel>
        <h2
          id={id}
          className="mt-5 max-w-3xl text-[length:var(--text-display-sm)] font-medium text-ink"
        >
          {title}
        </h2>
      </Reveal>
      {children}
    </section>
  );
}

export default function ExperiencePage() {
  const currentRole = roles[0];
  const constellation = currentRole?.constellation;
  const last = roles.length - 1;

  return (
    <>
      <PageHeader
        index="03"
        label="Experience"
        title="From collecting the data to deciding with it"
        lede="Three roles in Chennai since late 2023 — web crawling, pipelines and dashboards first, then production computer vision for identity, fraud and document risk. Most recent first."
      />

      <div className="shell">
        {/* ---------------- Timeline ---------------- */}
        <section aria-labelledby="trajectory" className="py-16 sm:py-24">
          <Reveal>
            <SectionLabel index="01">Trajectory</SectionLabel>
            <h2
              id="trajectory"
              className="mt-5 max-w-3xl text-[length:var(--text-display-sm)] font-medium text-ink"
            >
              Three roles, one direction of travel
            </h2>
          </Reveal>

          {/*
            Below lg the spine is the list item's left border and the date
            sits above the card. From lg the date takes a right-aligned
            column and the spine moves to the content column.
          */}
          <ol className="mt-12">
            {roles.map((role, i) => (
              <Reveal
                key={`${role.company}-${role.period}`}
                as="li"
                delay={Math.min(i, 3) * 0.05}
                className={[
                  "border-l border-line-2 pl-8 pb-12 last:pb-0 lg:grid lg:grid-cols-[9rem_1fr] lg:border-l-0 lg:pb-0 lg:pl-0",
                ].join(" ")}
              >
                {/* Date column */}
                <div className="mb-3 flex flex-wrap items-baseline gap-x-3 gap-y-1 lg:mb-0 lg:flex-col lg:items-end lg:gap-1 lg:pr-8 lg:text-right">
                  {role.start ? (
                    <time
                      dateTime={role.start}
                      className={
                        role.current
                          ? "mono-meta text-ink"
                          : "mono-meta text-ink-3"
                      }
                    >
                      {role.period}
                    </time>
                  ) : (
                    <span className="mono-meta text-ink-3">{role.period}</span>
                  )}
                  <span className="mono-label">{role.location}</span>
                </div>

                {/* Content column — carries the spine from lg up */}
                <div
                  className={[
                    "relative lg:border-l lg:border-line-2 lg:pl-8",
                    i === last ? "" : "lg:pb-12",
                  ].join(" ")}
                >
                  {/* Marker on the spine. Cyan only for the current role. */}
                  <span
                    aria-hidden="true"
                    className={[
                      "absolute top-2 -left-9 size-2 rounded-full lg:-left-1",
                      role.current ? "bg-signal" : "bg-ink-4",
                    ].join(" ")}
                  />

                  <article className="rounded-card border border-line bg-surface shadow-card p-6">
                    <h3 className="text-[length:var(--text-fluid-lg)] font-medium text-ink">
                      {role.company}
                    </h3>

                    <p className="mono-meta mt-1 text-ink-2">{role.title}</p>

                    {role.titleNote && (
                      <p className="mt-3 max-w-xl border-l border-line-2 pl-3 text-sm leading-relaxed text-ink-3">
                        {role.titleNote}
                      </p>
                    )}

                    <p className="mt-5 max-w-2xl text-[length:var(--text-fluid-base)] leading-relaxed text-ink-2">
                      {role.summary}
                    </p>

                    <ul className="mt-6 max-w-2xl list-disc space-y-3 pl-4 marker:text-ink-4">
                      {role.highlights.map((highlight) => (
                        <li
                          key={highlight}
                          className="text-[0.9375rem] leading-relaxed text-ink-2"
                        >
                          {highlight}
                        </li>
                      ))}
                    </ul>

                    <div className="mt-8 border-t border-line pt-5">
                      <p className="mono-label">Capabilities</p>
                      <ul className="mt-3 flex flex-wrap gap-2">
                        {role.capabilities.map((capability) => (
                          <li key={capability}>
                            <Tag>{capability}</Tag>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </article>
                </div>
              </Reveal>
            ))}
          </ol>
        </section>

        {/* ---------------- Current domains ---------------- */}
        {currentRole && constellation && constellation.length > 0 && (
          <Section
            index="02"
            label="Current domains"
            title="What the work at the current role actually spans"
            id="domains"
          >
            <Reveal delay={0.05}>
              <figure className="mt-8">
                <ul className="grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-2">
                  {constellation.map((node) => (
                    <li key={node.name} className="bg-surface p-5">
                      <h3 className="text-[0.9375rem] font-medium text-ink">
                        {node.name}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-ink-3">
                        {node.detail}
                      </p>
                    </li>
                  ))}
                </ul>

                <figcaption className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-3">
                  The four domains the {currentRole.title} role at{" "}
                  {currentRole.company} sits across. Schematic, not an org chart
                  — each one feeds the same question of whether an identity and
                  its paperwork can be trusted.
                </figcaption>
              </figure>
            </Reveal>
          </Section>
        )}

        {/* ---------------- Capabilities ---------------- */}
        <Section
          index={constellation && constellation.length > 0 ? "03" : "02"}
          label="Capabilities"
          title="Grouped by what they are for, not scored out of ten"
          id="capabilities"
        >
          <Reveal delay={0.05}>
            <div className="mt-8 grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-2">
              {skillGroups.map((group) => (
                <div key={group.name} className="bg-surface p-6">
                  <h3 className="mono-label">{group.name}</h3>
                  <p className="mt-2 text-sm leading-snug text-ink-3">
                    {group.description}
                  </p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {group.skills.map((skill) => (
                      <li
                        key={skill}
                        className="inline-flex items-center gap-2 rounded-md border border-line-2 bg-surface-2 px-2 py-1 font-mono text-xs text-ink-2"
                      >
                        {hasTechLogo(skill) && (
                          <TechLogo name={skill} className="size-4 text-ink-3" />
                        )}
                        {skill}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Reveal>
        </Section>
      </div>
    </>
  );
}
