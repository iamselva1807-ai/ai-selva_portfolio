import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PipelineDiagram from "@/components/visual/PipelineDiagram";
import ProjectBanner from "@/components/visual/banners/ProjectBanner";
import { Lock } from "lucide-react";
import { TechLogo, hasTechLogo } from "@/components/ui/Icons";
import ArchitectureDiagram from "@/components/visual/ArchitectureDiagram";
import { SectionLabel, OwnershipBadge, Tag } from "@/components/ui/Label";
import { ArrowGlyph, CTA } from "@/components/ui/Button";
import { Reveal, RevealGroup, RevealItem } from "@/components/ui/Reveal";
import { projects, getProject, adjacentProjects } from "@/content/projects";
import { buildPageMetadata } from "@/content/metadata";

// The outcome grid paints its gap colour into empty cells, so the column count
// follows the number of outcomes rather than leaving a grey hole in the last row.
const OUTCOME_COLS: Record<number, string> = {
  1: "",
  2: "sm:grid-cols-2",
  3: "md:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-4",
};

/** Every case study is known at build time; anything else is a real 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return { title: "Case study not found" };
  return buildPageMetadata({
    route: `/work/${project.slug}`,
    title: project.title,
    description: project.tagline,
    type: "article",
  });
}

/** Section wrapper so every case study has identical rhythm. */
function Block({
  index,
  label,
  title,
  children,
}: {
  index: string;
  label: string;
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-line py-16 sm:py-24">
      <Reveal>
        <SectionLabel index={index}>{label}</SectionLabel>
        {title && (
          <h2 className="mt-5 max-w-3xl text-[length:var(--text-display-sm)] font-medium text-ink">
            {title}
          </h2>
        )}
      </Reveal>
      <Reveal delay={0.05}>{children}</Reveal>
    </section>
  );
}

function Prose({ body }: { body: string[] }) {
  return (
    <div className="mt-6 max-w-2xl space-y-5">
      {body.map((p, i) => (
        <p key={i} className="text-[length:var(--text-fluid-base)] leading-relaxed text-ink-2">
          {p}
        </p>
      ))}
    </div>
  );
}

export default async function CaseStudy({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const { prev, next } = adjacentProjects(project.slug);

  return (
    <article>
      {/* ---------------- Header ---------------- */}
      <header className="shell pt-32 pb-12 sm:pt-40">
        <Reveal>
          <Link
            href="/work"
            className="group mono-meta inline-flex min-h-11 items-center gap-2 text-ink-3 transition-colors duration-150 ease-[var(--ease)] hover:text-ink"
          >
            <ArrowGlyph className="rotate-180" />
            All work
          </Link>

          <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2">
            <OwnershipBadge
              ownership={project.ownership}
              note={project.ownershipNote}
            />
          </div>

          <h1 className="mt-6 max-w-4xl text-[length:var(--text-display)] font-medium text-ink">
            {project.title}
          </h1>
          <p className="mono-meta mt-3 text-ink-3">{project.subtitle}</p>

          <p className="mt-6 max-w-2xl text-[length:var(--text-fluid-lg)] leading-relaxed text-ink-2">
            {project.tagline}
          </p>
        </Reveal>

        {/* Metadata readout */}
        <RevealGroup
          className="mt-12 grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-2 lg:grid-cols-4"
          delay={0.08}
        >
          {[
            { label: "Role", value: project.role },
            { label: "Category", value: project.category },
            ...(project.period
              ? [{ label: "Period", value: project.period }]
              : []),
            { label: "Ownership", value: project.ownership },
          ].map((item) => (
            <RevealItem key={item.label} className="bg-surface p-5">
              <p className="mono-label">{item.label}</p>
              <p className="mt-2 text-sm leading-snug text-ink-2">{item.value}</p>
            </RevealItem>
          ))}
        </RevealGroup>

        <div className="mt-8 flex flex-wrap gap-2">
          {project.focus.map((f) => (
            <Tag key={f}>{f}</Tag>
          ))}
        </div>
      </header>

      <div className="shell">
        <Reveal>
          <figure className="overflow-hidden rounded-panel border border-line bg-void-2">
            <ProjectBanner slug={project.slug} className="aspect-[16/9] h-auto w-full" />
            <figcaption className="mono-meta border-t border-line px-5 py-3 text-ink-3">
              Original conceptual illustration — not a screenshot of the production system.
            </figcaption>
          </figure>
        </Reveal>
      </div>

      <div className="shell">
        {/* ---------------- Challenge ---------------- */}
        <Block index="01" label="The challenge" title={project.challenge.heading}>
          <Prose body={project.challenge.body} />
        </Block>

        {/* ---------------- Approach ---------------- */}
        <Block index="02" label="The approach" title={project.approach.heading}>
          <Prose body={project.approach.body} />
          <PipelineDiagram steps={project.approach.pipeline} />
        </Block>

        {/* ---------------- Contribution ---------------- */}
        <Block index="03" label="My contribution" title="What I actually built">
          <RevealGroup className="mt-8 grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-2">
            {project.contribution.map((c) => (
              <RevealItem
                key={c.title}
                className="bg-surface p-6 sm:last:odd:col-span-2"
              >
                <h3 className="text-[0.9375rem] font-medium text-ink">{c.title}</h3>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-2">
                  {c.detail}
                </p>
              </RevealItem>
            ))}
          </RevealGroup>
        </Block>

        {/* ---------------- Architecture ---------------- */}
        <Block
          index="04"
          label="High-level architecture"
          title="How the pieces fit together"
        >
          <ArchitectureDiagram
            layers={project.architecture.layers}
            caption={project.architecture.caption}
          />
        </Block>

        {/* ---------------- Technology ---------------- */}
        <Block index="05" label="Technology">
          <RevealGroup className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {project.technologies.map((group) => (
              <RevealItem key={group.group}>
                <p className="mono-label">{group.group}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <span
                      key={item}
                      className="inline-flex items-center gap-2 rounded-md border border-line-2 bg-surface-2 px-2 py-1 text-xs text-ink-2"
                    >
                      {hasTechLogo(item) && <TechLogo name={item} className="size-4 text-ink-3" />}
                      {item}
                    </span>
                  ))}
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
        </Block>

        {/* ---------------- Outcomes ---------------- */}
        <Block index="06" label="Outcome" title="What changed">
          <RevealGroup className={`mt-8 grid gap-px overflow-hidden rounded-card border border-line bg-line ${OUTCOME_COLS[project.outcomes.length] ?? OUTCOME_COLS[4]}`}>
            {project.outcomes.map((o) => (
              <RevealItem key={o.label} className="bg-surface p-6">
                <p className="text-[length:var(--text-fluid-xl)] font-medium text-balance text-ink">
                  {o.value}
                </p>
                <p className="mt-2 text-sm text-ink">{o.label}</p>
                <p className="mt-2 text-sm leading-relaxed text-ink-3">{o.note}</p>
              </RevealItem>
            ))}
          </RevealGroup>

          <div className="mt-12 max-w-2xl space-y-4">
            <p className="mono-label">What I took from it</p>
            {project.learnings.map((l, i) => (
              <p key={i} className="text-[0.9375rem] leading-relaxed text-ink-2">
                {l}
              </p>
            ))}
          </div>
        </Block>

        {/* ---------------- Confidentiality ---------------- */}
        <section className="border-t border-line py-16">
          <Reveal>
            <div className="rounded-card border border-line bg-surface p-6 sm:p-8">
              <p className="mono-label flex items-center gap-2">
                <Lock aria-hidden="true" className="size-4 shrink-0 text-ink-3" strokeWidth={1.5} />
                Confidentiality
              </p>
              <p className="mt-3 max-w-2xl text-[0.9375rem] leading-relaxed text-ink-2">
                {project.confidentiality}
              </p>
            </div>
          </Reveal>
        </section>
      </div>

      {/* ---------------- Prev / next ---------------- */}
      <nav aria-label="More case studies" className="shell pb-8">
        <div className="grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-2">
          {[
            { project: prev, dir: "Previous" as const },
            { project: next, dir: "Next" as const },
          ].map(({ project: p, dir }) =>
            p ? (
              <Link
                key={dir}
                href={`/work/${p.slug}`}
                className="group bg-surface p-6 transition-colors duration-150 ease-[var(--ease)] hover:bg-surface-2 focus-visible:-outline-offset-4"
              >
                <span className="mono-label">{dir}</span>
                <span className="mt-3 flex items-center gap-2 text-[length:var(--text-fluid-lg)] font-medium text-ink">
                  {p.title}
                  <ArrowGlyph />
                </span>
                <span className="mono-meta mt-2 block text-ink-3">
                  {p.subtitle}
                </span>
              </Link>
            ) : null,
          )}
        </div>
      </nav>

      <section className="shell pb-24 text-center sm:pb-32">
        <CTA href="/work" variant="secondary">
          Back to all work
        </CTA>
      </section>
    </article>
  );
}
