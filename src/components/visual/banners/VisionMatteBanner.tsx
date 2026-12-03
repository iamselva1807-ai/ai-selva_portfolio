/**
 * VisionMatteBanner — conceptual illustration for the VisionMatte project:
 * a selfie over a busy background becomes a soft alpha matte (white person,
 * black background, a grey band where hair is partly transparent), and the
 * matte drives a composite with the background blurred away.
 * Abstract only: no real photo, no face, no product UI.
 */

const label = {
  fontFamily: "var(--font-mono)",
  fontSize: 12,
  letterSpacing: 0,
  fill: "var(--color-ink-3)",
} as const;

/** Head-and-shoulders outline in a 160 × 220 box, origin top-left. */
const PERSON =
  "M80 18 C56 18 40 38 40 64 C40 84 48 100 58 110 C58 116 56 122 50 126 C28 134 12 148 8 172 L4 220 L156 220 L152 172 C148 148 132 134 110 126 C104 122 102 116 102 110 C112 100 120 84 120 64 C120 38 104 18 80 18 Z";

/** Flyaway strands around the crown, the part a hard mask cuts off. */
const STRANDS = [
  "M52 34 C44 22 40 14 34 10",
  "M62 24 C58 12 56 6 52 2",
  "M80 18 C80 8 82 2 86 0",
  "M98 24 C104 12 108 8 114 6",
  "M110 36 C120 26 126 22 132 20",
];

/** Background "scene" lines: the clutter the matte removes. */
const SCENE = [
  [0, 40, 160, 40],
  [0, 70, 120, 70],
  [24, 0, 24, 220],
  [136, 0, 136, 220],
  [0, 150, 160, 150],
];

function Panel({ x, children }: { x: number; children: React.ReactNode }) {
  return (
    <g transform={`translate(${x} 104)`}>
      <rect x="0" y="0" width="160" height="220" rx="10" fill="var(--color-surface-2)" stroke="var(--color-line-bright)" strokeWidth="1" />
      <svg x="0" y="0" width="160" height="220" viewBox="0 0 160 220" overflow="hidden">
        {children}
      </svg>
    </g>
  );
}

export default function VisionMatteBanner({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 800 450"
      className={className}
      role="img"
      aria-label="Illustration: a head-and-shoulders silhouette in front of a cluttered background becomes a soft alpha matte — white person, dark background, a grey band where the hair is partly transparent — and the matte produces a composite with the background blurred."
    >
      <defs>
        <linearGradient id="vmb-band" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--color-signal-pale)" stopOpacity="0.55" />
          <stop offset="1" stopColor="var(--color-signal-pale)" stopOpacity="0.15" />
        </linearGradient>
      </defs>

      {/* ---- 1. Photo: person over a busy scene ---- */}
      <text x="96" y="92" {...label}>photo</text>
      <Panel x={96}>
        <g stroke="var(--color-line-bright)" strokeWidth="6" strokeLinecap="round" opacity="0.7">
          {SCENE.map(([x1, y1, x2, y2]) => (
            <line key={`${x1}-${y1}-${x2}-${y2}`} x1={x1} y1={y1} x2={x2} y2={y2} />
          ))}
        </g>
        <path d={PERSON} fill="var(--color-ink-3)" fillOpacity="0.55" />
        <g fill="none" stroke="var(--color-ink-3)" strokeWidth="1.5" strokeLinecap="round" opacity="0.8">
          {STRANDS.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
      </Panel>

      {/* ---- flow ---- */}
      <g fill="none" stroke="var(--color-signal)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M272 214 H312" strokeDasharray="2 6" />
        <path d="M304 208 L312 214 L304 220" />
      </g>

      {/* ---- 2. Matte (focal): soft alpha, the edge band highlighted ---- */}
      <text x="320" y="92" {...label} fill="var(--color-signal)">alpha matte</text>
      <Panel x={320}>
        <rect x="0" y="0" width="160" height="220" fill="var(--color-void-2)" />
        <path d={PERSON} fill="var(--color-ink)" />
        {/* the soft band: partial opacity around the boundary */}
        <path d={PERSON} fill="none" stroke="url(#vmb-band)" strokeWidth="9" strokeLinejoin="round" />
        <g fill="none" stroke="var(--color-signal-pale)" strokeWidth="1.5" strokeLinecap="round" opacity="0.75">
          {STRANDS.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
      </Panel>
      {/* readout: a value scale from 0 to 1 */}
      <g transform="translate(320 340)">
        <rect x="0" y="0" width="160" height="4" rx="2" fill="var(--color-line-2)" />
        <rect x="0" y="0" width="160" height="4" rx="2" fill="var(--color-signal)" opacity="0.6" />
        <text x="0" y="22" {...label}>0</text>
        <text x="160" y="22" textAnchor="end" {...label}>1</text>
      </g>

      {/* ---- flow ---- */}
      <g fill="none" stroke="var(--color-signal)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M496 214 H536" strokeDasharray="2 6" />
        <path d="M528 208 L536 214 L528 220" />
      </g>

      {/* ---- 3. Composite: background blurred away, edges intact ---- */}
      <text x="544" y="92" {...label}>composite</text>
      <Panel x={544}>
        <g stroke="var(--color-line-2)" strokeWidth="18" strokeLinecap="round" opacity="0.45">
          {SCENE.map(([x1, y1, x2, y2]) => (
            <line key={`${x1}-${y1}-${x2}-${y2}`} x1={x1} y1={y1} x2={x2} y2={y2} />
          ))}
        </g>
        <path d={PERSON} fill="var(--color-ink-2)" />
        <g fill="none" stroke="var(--color-ink-2)" strokeWidth="1.5" strokeLinecap="round">
          {STRANDS.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
      </Panel>
    </svg>
  );
}
