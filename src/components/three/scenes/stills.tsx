// Static SVG "stills" of the four systems scenes at their final state.
// Used as the placeholder before a ScrollScene canvas mounts and as the
// permanent fallback when WebGL is unavailable. Each is a quiet 2D drawing
// in the palette: ink-3 points, cyan (signal) structure, a single amber
// (verdict) decision moment. No text, no animation, deterministic markup.

const INK = "var(--color-ink-3)";
const LINE = "var(--color-line-bright)";
const SIGNAL = "var(--color-signal)";
const VERDICT = "var(--color-verdict)";
const SURFACE = "var(--color-surface-2)";

const svgProps = {
  viewBox: "0 0 800 640",
  width: "100%",
  height: "100%",
  preserveAspectRatio: "xMidYMid slice",
  "aria-hidden": true,
  focusable: false,
} as const;

/** Small deterministic PRNG (mulberry32) so server and client markup match. */
function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Dot = { x: number; y: number; r: number; o: number };

function facePoints(): Dot[] {
  const rnd = seeded(1807);
  const dots: Dot[] = [];
  const cx = 400;
  const cy = 320;
  // Oval outline: 150 dots scattered along an ellipse with slight jitter.
  for (let i = 0; i < 150; i++) {
    const t = (i / 150) * Math.PI * 2;
    const j = 1 + (rnd() - 0.5) * 0.06;
    dots.push({
      x: cx + Math.cos(t) * 160 * j,
      y: cy + Math.sin(t) * 205 * j,
      r: 1.5 + rnd(),
      o: 0.5,
    });
  }
  // Feature clusters: eyes, nose bridge, mouth.
  const clusters: [number, number, number, number, number][] = [
    [340, 275, 28, 12, 28],
    [460, 275, 28, 12, 28],
    [400, 345, 12, 34, 20],
    [400, 418, 46, 10, 24],
  ];
  for (const [fx, fy, rx, ry, n] of clusters) {
    for (let i = 0; i < n; i++) {
      const t = rnd() * Math.PI * 2;
      const d = Math.sqrt(rnd());
      dots.push({
        x: fx + Math.cos(t) * rx * d,
        y: fy + Math.sin(t) * ry * d,
        r: 1.5 + rnd(),
        o: 0.5,
      });
    }
  }
  return dots;
}

function clusterPoints(): Dot[] {
  const rnd = seeded(2024);
  const dots: Dot[] = [];
  for (let i = 0; i < 300; i++) {
    // Gaussian-ish via sum of uniforms, centred right of the cyan query.
    const gx = rnd() + rnd() + rnd() - 1.5;
    const gy = rnd() + rnd() + rnd() - 1.5;
    dots.push({
      x: 440 + gx * 190,
      y: 320 + gy * 150,
      r: 1.3 + rnd() * 1.4,
      o: 0.2 + rnd() * 0.5,
    });
  }
  return dots;
}

const FACE = facePoints();
const CLUSTER = clusterPoints();
const LANDMARKS: [number, number][] = [
  [340, 275],
  [460, 275],
  [400, 350],
  [356, 418],
  [444, 418],
];

function Dots({ dots, fill }: { dots: Dot[]; fill: string }) {
  return (
    <g fill={fill}>
      {dots.map((d, i) => (
        <circle key={i} cx={d.x.toFixed(1)} cy={d.y.toFixed(1)} r={d.r.toFixed(1)} opacity={d.o.toFixed(2)} />
      ))}
    </g>
  );
}

export function FaceCloudStill() {
  const ring = LANDMARKS.map((p) => p.join(",")).join(" ");
  return (
    <svg {...svgProps}>
      <circle cx={400} cy={320} r={230} fill="none" stroke={VERDICT} strokeWidth={1} opacity={0.5} />
      <Dots dots={FACE} fill={INK} />
      <polygon points={ring} fill="none" stroke={VERDICT} strokeWidth={1} opacity={0.8} />
      <line x1={340} y1={275} x2={400} y2={350} stroke={VERDICT} strokeWidth={1} opacity={0.8} />
      <line x1={460} y1={275} x2={400} y2={350} stroke={VERDICT} strokeWidth={1} opacity={0.8} />
      {LANDMARKS.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={5} fill={VERDICT} />
      ))}
    </svg>
  );
}

export function DocumentUnfoldStill() {
  const textLines = [150, 182, 214, 246, 278, 310, 342, 374, 406];
  const fields = [
    { y: 180, color: SIGNAL, hollow: false },
    { y: 290, color: VERDICT, hollow: true },
    { y: 400, color: SIGNAL, hollow: false },
  ];
  return (
    <svg {...svgProps}>
      <polygon points="120,110 400,88 420,520 150,540" fill={SURFACE} stroke={LINE} strokeWidth={1.2} />
      <g stroke={INK} strokeWidth={2} opacity={0.35} strokeLinecap="round">
        {textLines.map((y, i) => (
          <line key={y} x1={165} y1={y} x2={165 + 170 + ((i * 37) % 60)} y2={y - 8 - i * 0.6} />
        ))}
      </g>
      {fields.map((f) => (
        <g key={f.y}>
          <rect x={520} y={f.y} width={200} height={62} rx={4} fill="none" stroke={f.color} strokeWidth={1.2} />
          <line x1={548} y1={f.y + 31} x2={690} y2={f.y + 31} stroke={f.color} strokeWidth={1} opacity={0.35} />
          {f.hollow ? (
            <circle cx={540} cy={f.y + 31} r={5} fill="none" stroke={f.color} strokeWidth={1.5} />
          ) : (
            <circle cx={540} cy={f.y + 31} r={4} fill={f.color} />
          )}
          <line x1={400} y1={f.y + 31} x2={520} y2={f.y + 31} stroke={f.color} strokeWidth={1} opacity={0.4} />
        </g>
      ))}
      <g fill="none" stroke={SIGNAL} strokeWidth={1} strokeDasharray="4 6" opacity={0.6}>
        <path d="M720 211 Q760 211 760 300 L760 520" />
        <path d="M720 321 Q740 321 740 400 L740 520" />
        <path d="M720 431 Q730 431 730 520" />
      </g>
      <g stroke={SIGNAL} strokeWidth={1.2} fill={SURFACE}>
        <path d="M700 540 v48 a40 10 0 0 0 80 0 v-48" />
        <ellipse cx={740} cy={540} rx={40} ry={10} />
        <path d="M700 564 a40 10 0 0 0 80 0" fill="none" opacity={0.5} />
      </g>
    </svg>
  );
}

export function EmbeddingSpaceStill() {
  return (
    <svg {...svgProps}>
      <Dots dots={CLUSTER} fill={INK} />
      <circle cx={260} cy={320} r={70} fill={SIGNAL} opacity={0.14} />
      <circle cx={260} cy={320} r={70} fill="none" stroke={VERDICT} strokeWidth={1.2} opacity={0.9} />
      <line x1={236} y1={336} x2={286} y2={302} stroke={VERDICT} strokeWidth={1} />
      <circle cx={236} cy={336} r={4} fill={VERDICT} />
      <circle cx={286} cy={302} r={4} fill={VERDICT} />
    </svg>
  );
}

export function PipelineRailStill() {
  // Stations sampled along the S-curve; the last is the verdict.
  const stations: [number, number][] = [
    [80, 470],
    [180, 440],
    [280, 380],
    [400, 320],
    [520, 260],
    [630, 205],
    [730, 170],
  ];
  const diamond = ([x, y]: [number, number], s: number) =>
    `${x},${y - s} ${x + s},${y} ${x},${y + s} ${x - s},${y}`;
  const tail = [
    [690, 185, 0.5],
    [676, 192, 0.3],
    [662, 199, 0.15],
  ] as const;
  return (
    <svg {...svgProps}>
      <path
        d="M40 480 C 160 480, 200 420, 280 380 S 400 300, 520 260 S 660 190, 760 160"
        fill="none"
        stroke={INK}
        strokeWidth={1.5}
        opacity={0.8}
      />
      {stations.slice(0, 6).map((p) => (
        <polygon key={p[0]} points={diamond(p, 7)} fill={SURFACE} stroke={SIGNAL} strokeWidth={1.2} />
      ))}
      {tail.map(([x, y, o]) => (
        <circle key={x} cx={x} cy={y} r={2.5} fill={SIGNAL} opacity={o} />
      ))}
      <circle cx={704} cy={179} r={4} fill={SIGNAL} />
      <circle cx={730} cy={170} r={22} fill="none" stroke={VERDICT} strokeWidth={1} opacity={0.6} />
      <polygon points={diamond(stations[6], 8)} fill={VERDICT} stroke={VERDICT} strokeWidth={1.2} />
    </svg>
  );
}

/** Head-and-shoulders outline in the 800 × 640 still frame. */
const MATTE_PERSON =
  "M400 96 C344 96 306 140 306 200 C306 248 326 284 352 304 L352 340 C300 352 214 372 176 420 L150 560 L650 560 L624 420 C586 372 500 352 448 340 L448 304 C474 284 494 248 494 200 C494 140 456 96 400 96 Z";
const MATTE_STRANDS = [
  "M338 128 C326 106 318 92 304 84",
  "M362 106 C356 86 352 74 344 64",
  "M400 96 C400 78 404 66 410 58",
  "M438 106 C446 88 454 78 464 72",
  "M462 128 C478 112 490 104 504 100",
];

/** VisionMatte final state: defocused clutter behind a matted figure with an amber soft edge. */
export function MatteStill() {
  return (
    <svg {...svgProps}>
      <g stroke={INK} strokeWidth={14} strokeLinecap="round" opacity={0.12}>
        <line x1={40} y1={150} x2={760} y2={150} />
        <line x1={40} y1={300} x2={240} y2={300} />
        <line x1={560} y1={380} x2={760} y2={380} />
        <line x1={150} y1={40} x2={150} y2={600} />
        <line x1={660} y1={40} x2={660} y2={600} />
      </g>
      <path d={MATTE_PERSON} fill="var(--color-ink)" opacity={0.92} />
      <path d={MATTE_PERSON} fill="none" stroke={VERDICT} strokeWidth={6} strokeLinejoin="round" opacity={0.55} />
      <g fill="none" stroke={VERDICT} strokeWidth={2} strokeLinecap="round" opacity={0.8}>
        {MATTE_STRANDS.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </svg>
  );
}
