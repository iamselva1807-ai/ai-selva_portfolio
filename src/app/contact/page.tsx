import type { Metadata } from "next";
import { ArrowUpRight, Briefcase, Mail, MapPin } from "lucide-react";
import PageHeader from "@/components/shell/PageHeader";
import { SectionLabel } from "@/components/ui/Label";
import { ArrowGlyph, CTA } from "@/components/ui/Button";
import { LinkedInIcon } from "@/components/ui/Icons";
import { Reveal, RevealGroup, RevealItem } from "@/components/ui/Reveal";
import { identity } from "@/content/identity";
import { buildPageMetadata } from "@/content/metadata";
import { contactChannels, site, type ContactChannel } from "@/content/site";

export const metadata: Metadata = buildPageMetadata({ route: "/contact" });

function ChannelIcon({ id }: { id: ContactChannel["id"] }) {
  const cls = "size-4";
  if (id === "email") return <Mail aria-hidden="true" className={cls} strokeWidth={1.5} />;
  if (id === "linkedin") return <LinkedInIcon className={cls} />;
  return <Briefcase aria-hidden="true" className={cls} strokeWidth={1.5} />;
}

export default function ContactPage() {
  const email = contactChannels.find((c) => c.id === "email");

  return (
    <>
      <PageHeader index="06" label="Contact" title={identity.contactHeadline} lede={identity.contactBody}>
        <div className="mt-9 flex flex-wrap items-center gap-3">
          {email && (
            <CTA href={email.href} variant="primary">
              <Mail aria-hidden="true" className="size-4" strokeWidth={1.5} />
              Email me
            </CTA>
          )}
          <p className="mono-meta flex items-center gap-2">
            <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-signal" />
            {identity.availability}
          </p>
        </div>
      </PageHeader>

      <div className="shell pb-24 sm:pb-32">
        <section aria-labelledby="contact-channels" className="py-14 sm:py-20">
          <Reveal>
            <SectionLabel index="01">Channels</SectionLabel>
            <h2 id="contact-channels" className="mt-5 max-w-2xl text-[length:var(--text-display-sm)] font-medium text-ink">
              Direct routes, no form
            </h2>
          </Reveal>

          <RevealGroup as="ul" className="mt-10 grid gap-px overflow-hidden rounded-card border border-line bg-line shadow-card">
            {contactChannels.map((c) => (
              <RevealItem as="li" key={c.id}>
                <a
                  href={c.href}
                  {...(c.external ? { target: "_blank", rel: "noreferrer noopener" } : {})}
                  className="group flex items-center gap-5 bg-surface px-6 py-6 transition-colors duration-150 ease-[var(--ease)] hover:bg-surface-2 focus-visible:-outline-offset-4 sm:px-8 sm:py-8"
                >
                  <span
                    aria-hidden="true"
                    className="grid size-11 shrink-0 place-items-center rounded-control border border-line-2 bg-void text-ink-3 transition-colors duration-150 ease-[var(--ease)] group-hover:text-ink"
                  >
                    <ChannelIcon id={c.id} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="mono-label block">{c.label}</span>
                    <span className="mt-2 block text-[length:var(--text-fluid-lg)] font-medium break-words text-ink">
                      {c.value}
                      {c.external && <span className="sr-only"> (opens in a new tab)</span>}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="grid size-10 shrink-0 place-items-center rounded-control border border-line-2 text-ink-3 transition-colors duration-150 ease-[var(--ease)] group-hover:text-ink"
                  >
                    {c.external ? <ArrowUpRight className="size-4" /> : <ArrowGlyph className="size-4" />}
                  </span>
                </a>
              </RevealItem>
            ))}
          </RevealGroup>

          <Reveal delay={0.05}>
            <dl className="mt-12 grid gap-8 sm:grid-cols-2">
              <div>
                <dt className="mono-label flex items-center gap-2">
                  <MapPin aria-hidden="true" className="size-4" strokeWidth={1.5} />
                  Based in
                </dt>
                <dd className="mt-3 text-[length:var(--text-fluid-base)] text-ink-2">{site.location}</dd>
              </div>
              <div>
                <dt className="mono-label">Email, as plain text</dt>
                <dd className="mt-3 font-mono text-sm break-words text-ink-2 select-all">{site.email}</dd>
              </div>
            </dl>
          </Reveal>
        </section>
      </div>
    </>
  );
}
