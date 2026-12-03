import { CTA, ArrowGlyph } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { identity } from "@/content/identity";
import { site } from "@/content/site";

/** Shared closing invitation, used at the foot of most pages. */
export default function ClosingCTA() {
  return (
    <section className="shell py-24 sm:py-32">
      <Reveal>
        <div className="rounded-panel border border-line bg-surface shadow-card p-8 text-center sm:p-12">
          <h2 className="mx-auto max-w-2xl text-[length:var(--text-display-sm)] font-medium text-ink">
            {identity.contactHeadline}
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-[length:var(--text-fluid-base)] leading-relaxed text-ink-2">
            {identity.contactBody}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <CTA href={`mailto:${site.email}`} variant="primary">
              Get in touch
              <ArrowGlyph />
            </CTA>
            <CTA href="/contact" variant="secondary">
              Contact page
            </CTA>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
