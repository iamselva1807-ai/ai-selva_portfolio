import Link from "next/link";
import { Mail } from "lucide-react";
import { CTA, ArrowGlyph } from "@/components/ui/Button";
import { LinkedInIcon } from "@/components/ui/Icons";
import { SectionLabel } from "@/components/ui/Label";
import { Reveal } from "@/components/ui/Reveal";
import { identity } from "@/content/identity";
import { contactChannels } from "@/content/site";

/**
 * The close of the story. The headline is shared with /contact (it is where
 * this leads); the longer invitation lives only there. One primary action
 * (email), one secondary (LinkedIn); every other channel is on /contact.
 */
export default function ContactChapter() {
  const email = contactChannels.find((c) => c.id === "email");
  const linkedin = contactChannels.find((c) => c.id === "linkedin");
  return (
    <section id="contact" data-chapter="Contact" aria-labelledby="contact-title" className="shell pt-8 pb-24 sm:pb-32">
      <Reveal>
        <div className="rounded-panel border border-line bg-surface shadow-card px-6 py-16 text-center sm:px-12 sm:py-24">
          <div className="flex justify-center">
            <SectionLabel index="09">Contact</SectionLabel>
          </div>
          <h2 id="contact-title" className="mx-auto mt-6 max-w-2xl text-[length:var(--text-display)] font-medium text-balance text-ink">
            {identity.contactHeadline}
          </h2>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            {email && (
              <CTA href={email.href} variant="primary">
                <Mail aria-hidden="true" className="size-4" strokeWidth={1.5} />
                {email.value}
              </CTA>
            )}
            {linkedin && (
              <CTA href={linkedin.href} variant="secondary" external>
                <LinkedInIcon className="size-4" />
                {linkedin.label}
                <span className="sr-only"> (opens in a new tab)</span>
              </CTA>
            )}
          </div>
          <Link
            href="/contact"
            className="group mt-8 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-ink-2 transition-colors duration-150 ease-[var(--ease)] hover:text-ink"
          >
            All contact details
            <ArrowGlyph />
          </Link>
        </div>
      </Reveal>
    </section>
  );
}
