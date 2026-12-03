"use client";

import dynamic from "next/dynamic";
import { Mail } from "lucide-react";
import { CTA, ArrowGlyph } from "@/components/ui/Button";
import { RevealGroup, RevealItem } from "@/components/ui/Reveal";
import StarField from "@/components/visual/StarField";
import { identity } from "@/content/identity";
import { site } from "@/content/site";

// The ray-traced black hole is client-only (WebGL) and kept off the critical
// path: the hero text renders and becomes interactive first, then the canvas
// fades in over it.
const BlackHole = dynamic(() => import("@/components/visual/blackhole/BlackHole"), {
  ssr: false,
});

/**
 * The hero is a static composition: copy on the left, the black hole given
 * the right half on large screens and the band above the name on phones.
 * The black hole and the star field answer the pointer; nothing else moves
 * after the single entrance.
 */
export default function Hero() {
  return (
    <section
      id="introduction"
      data-chapter="Introduction"
      aria-labelledby="hero-name"
      className="relative isolate flex min-h-[100svh] items-center overflow-hidden pt-24 pb-24 sm:pt-28"
    >
      {/* Stars live only inside the hero, behind the black hole. */}
      <StarField className="-z-20" density={0.8} />

      {/* Black hole: the right half on desktop, a backdrop above the name on
          phones. aria-hidden on the wrapper is NOT set — the canvas names
          itself for screen readers. */}
      <div className="pointer-events-none absolute inset-x-0 top-16 -z-10 aspect-video w-full origin-center scale-[1.35] sm:top-20 sm:scale-110 lg:top-1/2 lg:left-5/12 lg:w-auto lg:-translate-y-1/2 lg:scale-100">
        <BlackHole />
      </div>

      {/* Readability scrims: plain void fading to transparent, so the copy
          always sits on near-black. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-void via-void/70 via-40% to-transparent to-60% max-lg:hidden"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-transparent to-void to-40% lg:hidden"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-b from-transparent to-void"
      />

      <div className="shell relative w-full">
        <RevealGroup className="max-w-2xl pt-60 sm:pt-72 lg:pt-0" step={0.05}>
          <RevealItem as="div">
            <p className="mono-meta flex items-center gap-2 text-ink-3">
              <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-signal" />
              {identity.availability}
            </p>
          </RevealItem>

          <RevealItem as="div">
            <h1
              id="hero-name"
              className="mt-6 text-[length:var(--text-display-lg)] leading-[1.02] font-medium tracking-[-0.02em] text-ink"
            >
              <span className="block">Selvakumar</span>
              <span className="block">Manoharan</span>
            </h1>
            <p className="mt-6 max-w-xl text-[length:var(--text-display-sm)] leading-tight font-medium text-balance text-ink-2">
              {identity.heroHeadline}
            </p>
          </RevealItem>

          <RevealItem as="div">
            <p className="mono-meta mt-6 text-ink-3">{identity.heroSubline}</p>
            <p className="mt-4 max-w-xl text-[length:var(--text-fluid-lg)] leading-7 text-ink-2">
              {identity.heroIntro}
            </p>
          </RevealItem>

          <RevealItem as="div" className="mt-8 flex flex-wrap items-center gap-3">
            <CTA href="/#projects" variant="primary">
              Explore projects
              <ArrowGlyph />
            </CTA>
            <CTA href={`mailto:${site.email}`} variant="secondary">
              <Mail aria-hidden="true" className="size-4" strokeWidth={1.5} />
              Get in touch
            </CTA>
          </RevealItem>
        </RevealGroup>
      </div>
    </section>
  );
}
