import Link from "next/link";
import { ArrowGlyph } from "@/components/ui/Button";
import { OwnershipBadge } from "@/components/ui/Label";
import ProjectBanner from "@/components/visual/banners/ProjectBanner";
import type { Project } from "@/content/types";
import ProjectStack from "./ProjectStack";

const hover =
  "shadow-card transition-[color,background-color,border-color,transform,box-shadow] duration-200 ease-[var(--ease)] hover:-translate-y-0.5 hover:shadow-card-raised hover:border-line-bright hover:bg-surface-2 focus-visible:outline-offset-4";

/** The flagship: banner beside the story, at twice the weight of the rest. */
export function FeaturedProject({ project }: { project: Project }) {
  return (
    <article className="group">
      <Link
        href={`/work/${project.slug}`}
        aria-label={`${project.title} — case study`}
        className={`grid overflow-hidden rounded-panel border border-line bg-surface lg:grid-cols-[1.25fr_1fr] ${hover}`}
      >
        <div className="border-b border-line bg-void-2 shadow-[inset_0_-1px_0_var(--color-line)] lg:border-r lg:border-b-0">
          <ProjectBanner slug={project.slug} className="aspect-[16/9] h-full w-full" />
        </div>
        <div className="flex flex-col p-6 sm:p-8">
          <p className="mono-label">Featured</p>
          <h2 className="mt-4 text-[length:var(--text-display-sm)] font-medium text-balance text-ink">
            {project.title}
          </h2>
          <p className="mono-meta mt-2 text-ink-3">{project.subtitle}</p>
          <div className="mt-4">
            <OwnershipBadge ownership={project.ownership} note={project.ownershipNote} />
          </div>
          <p className="mt-5 text-[length:var(--text-fluid-base)] leading-relaxed text-ink-2">{project.cardSummary}</p>
          <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-5">
            <div>
              <dt className="mono-label">Role</dt>
              <dd className="mt-1 text-sm text-ink-2">{project.role.split(" — ")[0]}</dd>
            </div>
            {project.period && (
              <div>
                <dt className="mono-label">Period</dt>
                <dd className="mono-meta mt-1 text-ink-2">{project.period}</dd>
              </div>
            )}
          </dl>
          <ProjectStack project={project} className="mt-6" />
          <span className="mono-meta mt-auto inline-flex items-center gap-2 pt-8 text-ink-3 transition-colors duration-150 ease-[var(--ease)] group-hover:text-ink">
            Case study
            <ArrowGlyph />
          </span>
        </div>
      </Link>
    </article>
  );
}

/** Supporting projects: banner on top, compact story, the same onward link. */
export function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="group h-full">
      <Link
        href={`/work/${project.slug}`}
        aria-label={`${project.title} — case study`}
        className={`flex h-full flex-col overflow-hidden rounded-card border border-line bg-surface ${hover}`}
      >
        <div className="border-b border-line bg-void-2 shadow-[inset_0_-1px_0_var(--color-line)]">
          <ProjectBanner slug={project.slug} className="aspect-[16/9] h-auto w-full" />
        </div>
        <div className="flex flex-1 flex-col p-6">
          <OwnershipBadge ownership={project.ownership} />
          <h2 className="mt-4 text-[length:var(--text-fluid-lg)] font-medium text-balance text-ink">
            {project.title}
          </h2>
          <p className="mono-meta mt-1 text-ink-3">{project.subtitle}</p>
          <p className="mt-4 text-[0.9375rem] leading-relaxed text-ink-2">{project.tagline}</p>
          <ProjectStack project={project} max={4} className="mt-5" />
          <span className="mono-meta mt-auto inline-flex items-center gap-2 pt-6 text-ink-3 transition-colors duration-150 ease-[var(--ease)] group-hover:text-ink">
            Case study
            <ArrowGlyph />
          </span>
        </div>
      </Link>
    </article>
  );
}
