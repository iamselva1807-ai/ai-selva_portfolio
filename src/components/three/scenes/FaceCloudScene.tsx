"use client";

/**
 * FaceCloudScene — one selfie becoming a decision.
 *
 * ~3000 points begin as a loose, drifting sphere (capture), converge onto a
 * procedurally generated face mesh while the head straightens to face the
 * camera (detect & align), get swept twice by a thin cyan scan line that
 * briefly brightens the points it crosses (liveness), and finally five
 * landmarks — eye centres, nose tip, mouth corners — turn verdict amber,
 * link into the classic 5-point alignment graph and a ring draws around the
 * head (match).
 *
 * Progress windows:
 *   0.00 – 0.25  Capture: scattered volume, slow drift, dim ink-3/cyan.
 *   0.25 – 0.50  Detect & align: points morph onto the face; yaw 0.35 → 0.
 *   0.50 – 0.75  Liveness gate: scan line sweeps top→bottom twice.
 *   0.75 – 1.00  Match: landmarks grow and go amber, graph + ring draw in.
 *
 * Idle (not pinned): final matched state with a slow ±0.12 rad yaw sway.
 * Reduced motion: final matched state, drawn once, no animation.
 */

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { SCENE_COLORS, window01, type SceneProps } from "./types";

const COUNT = 3000;
const HEAD = { rx: 1.0, ry: 1.3, rz: 0.9 };
const EYE = { x: 0.38, y: 0.25 };
const MOUTH_Y = -0.55;
const RING_RADIUS = 1.55;
const RING_SEGMENTS = 64;

/** Deterministic pseudo-random so the scene is identical on every mount. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** z on the front of the head ellipsoid for a given (x, y), or 0 outside it. */
function headZ(x: number, y: number): number {
  const d = 1 - (x * x) / (HEAD.rx * HEAD.rx) - (y * y) / (HEAD.ry * HEAD.ry);
  return d > 0 ? HEAD.rz * Math.sqrt(d) : 0;
}

/** Eye-socket indent: a soft dip in z around each eye centre. */
function socketIndent(x: number, y: number): number {
  let indent = 0;
  for (const ex of [-EYE.x, EYE.x]) {
    const dx = (x - ex) / 0.22;
    const dy = (y - EYE.y) / 0.14;
    const d2 = dx * dx + dy * dy;
    if (d2 < 1) {
      const f = 1 - d2;
      indent = Math.max(indent, 0.1 * f * f);
    }
  }
  return indent;
}

type Landmark = [number, number, number];

function landmarks(): Landmark[] {
  const eyeZ = headZ(EYE.x, EYE.y) - 0.1;
  const noseZ = headZ(0, -0.3) + 0.25;
  const mouthZ = headZ(0.35, MOUTH_Y) + 0.02;
  return [
    [-EYE.x, EYE.y, eyeZ],
    [EYE.x, EYE.y, eyeZ],
    [0, -0.3, noseZ],
    [-0.35, MOUTH_Y, mouthZ],
    [0.35, MOUTH_Y, mouthZ],
  ];
}

/** Edges of the 5-point alignment graph, indexing `landmarks()`. */
const GRAPH_EDGES: [number, number][] = [
  [0, 1],
  [0, 2],
  [1, 2],
  [2, 3],
  [2, 4],
  [3, 4],
];

function buildArrays() {
  const rand = mulberry32(1807);
  const scatter = new Float32Array(COUNT * 3);
  const face = new Float32Array(COUNT * 3);
  const phase = new Float32Array(COUNT);
  const mix = new Float32Array(COUNT); // 0 = ink-3, 1 = signal

  // Capture: loose sphere of radius ~2.2 with a soft core.
  for (let i = 0; i < COUNT; i++) {
    const u = rand() * 2 - 1;
    const t = rand() * Math.PI * 2;
    const r = 2.2 * Math.cbrt(rand());
    const s = Math.sqrt(1 - u * u);
    scatter[i * 3] = r * s * Math.cos(t);
    scatter[i * 3 + 1] = r * u;
    scatter[i * 3 + 2] = r * s * Math.sin(t);
    phase[i] = rand() * Math.PI * 2;
    mix[i] = rand();
  }

  // Face: front hemisphere of the head ellipsoid plus denser features.
  let i = 0;
  const put = (x: number, y: number, z: number) => {
    face[i * 3] = x;
    face[i * 3 + 1] = y;
    face[i * 3 + 2] = z;
    i++;
  };

  const EYE_RING = 280;
  const NOSE = 160;
  const MOUTH = 200;
  const SURFACE = COUNT - EYE_RING * 2 - NOSE - MOUTH;

  for (let k = 0; k < SURFACE; k++) {
    // Uniform on the unit sphere, keep the front (z > 0) half.
    const u = rand() * 2 - 1;
    const t = rand() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    const ux = s * Math.cos(t);
    const uz = Math.abs(s * Math.sin(t));
    const x = HEAD.rx * ux;
    const y = HEAD.ry * u;
    const z = HEAD.rz * uz - socketIndent(x, y);
    put(x, y, z);
  }

  for (const ex of [-EYE.x, EYE.x]) {
    for (let k = 0; k < EYE_RING; k++) {
      const a = rand() * Math.PI * 2;
      const r = 0.09 + 0.12 * Math.sqrt(rand());
      const x = ex + r * Math.cos(a);
      const y = EYE.y + r * 0.7 * Math.sin(a);
      put(x, y, headZ(x, y) - socketIndent(x, y));
    }
  }

  for (let k = 0; k < NOSE; k++) {
    const f = k / (NOSE - 1);
    const y = 0.3 - 0.6 * f;
    const x = (rand() - 0.5) * 0.05 * (0.4 + f);
    // Ridge rises toward the tip, then the base sits slightly back.
    const lift = 0.25 * Math.sin(Math.min(1, f * 1.1) * Math.PI * 0.5);
    put(x, y, headZ(x, y) + lift);
  }

  for (let k = 0; k < MOUTH; k++) {
    const f = k / (MOUTH - 1);
    const x = -0.35 + 0.7 * f;
    const y = MOUTH_Y - 0.06 * Math.sin(f * Math.PI) + (rand() - 0.5) * 0.03;
    put(x, y, headZ(x, y) + 0.02);
  }

  return { scatter, face, phase, mix };
}

export default function FaceCloudScene({ progress, idle, reduced }: SceneProps) {
  const invalidate = useThree((s) => s.invalidate);
  const group = useRef<THREE.Group>(null);
  const cloud = useRef<THREE.Points>(null);
  const marks = useRef<THREE.Points>(null);
  const graph = useRef<THREE.LineSegments>(null);
  const ring = useRef<THREE.Line>(null);
  const scan = useRef<THREE.Line>(null);
  const settled = useRef(false);

  const data = useMemo(() => {
    const { scatter, face, phase, mix } = buildArrays();
    const positions = new Float32Array(scatter);
    const colors = new Float32Array(COUNT * 3);
    const intensity = new Float32Array(COUNT);

    const c = (hex: string) => new THREE.Color(hex);
    const ink3 = c(SCENE_COLORS.ink3);
    const signal = c(SCENE_COLORS.signal);
    const bright = c(SCENE_COLORS.signalBright);
    const cyan = c(SCENE_COLORS.signal);
    const amber = c(SCENE_COLORS.verdict);

    const base = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) {
      base[i * 3] = THREE.MathUtils.lerp(ink3.r, signal.r, mix[i]);
      base[i * 3 + 1] = THREE.MathUtils.lerp(ink3.g, signal.g, mix[i]);
      base[i * 3 + 2] = THREE.MathUtils.lerp(ink3.b, signal.b, mix[i]);
    }

    const cloudGeometry = new THREE.BufferGeometry();
    cloudGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    cloudGeometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const marksPos = new Float32Array(landmarks().flat());
    const marksGeometry = new THREE.BufferGeometry();
    marksGeometry.setAttribute("position", new THREE.BufferAttribute(marksPos, 3));

    const lm = landmarks();
    const edges = new Float32Array(GRAPH_EDGES.flatMap(([a, b]) => [...lm[a], ...lm[b]]));
    const graphGeometry = new THREE.BufferGeometry();
    graphGeometry.setAttribute("position", new THREE.BufferAttribute(edges, 3));

    const ringPos = new Float32Array((RING_SEGMENTS + 1) * 3);
    for (let k = 0; k <= RING_SEGMENTS; k++) {
      const a = -Math.PI / 2 + (k / RING_SEGMENTS) * Math.PI * 2;
      ringPos[k * 3] = Math.cos(a) * RING_RADIUS;
      ringPos[k * 3 + 1] = Math.sin(a) * RING_RADIUS;
      ringPos[k * 3 + 2] = 0;
    }
    const ringGeometry = new THREE.BufferGeometry();
    ringGeometry.setAttribute("position", new THREE.BufferAttribute(ringPos, 3));

    const scanGeometry = new THREE.BufferGeometry();
    scanGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array([-1.45, 0, 1.15, 1.45, 0, 1.15]), 3),
    );

    return {
      scatter,
      face,
      phase,
      base,
      positions,
      colors,
      intensity,
      bright,
      cyan,
      amber,
      cloudGeometry,
      marksGeometry,
      graphGeometry,
      ringGeometry,
      scanGeometry,
    };
  }, []);

  useEffect(() => {
    return () => {
      data.cloudGeometry.dispose();
      data.marksGeometry.dispose();
      data.graphGeometry.dispose();
      data.ringGeometry.dispose();
      data.scanGeometry.dispose();
    };
  }, [data]);

  // Make sure the first (possibly only) frame is drawn under "demand".
  useEffect(() => {
    settled.current = false;
    invalidate();
  }, [idle, reduced, invalidate]);

  useFrame((state, delta) => {
    if (reduced && settled.current) return;

    const p = idle || reduced ? 1 : Math.min(1, Math.max(0, progress.current));
    const time = reduced ? 0 : state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);

    const align = window01(p, 0.25, 0.5);
    const live = Math.min(1, Math.max(0, (p - 0.5) / 0.25));
    const match = window01(p, 0.75, 1);

    const { scatter, face, phase, base, positions, colors, intensity, bright, cyan, amber } = data;

    // Scan line: two eased top→bottom sweeps across the liveness window.
    let scanY = 10;
    let scanOn = 0;
    if (live > 0 && live < 1) {
      const sweep = (live * 2) % 1;
      const eased = sweep * sweep * (3 - 2 * sweep);
      scanY = 1.45 - 2.9 * eased;
      scanOn = Math.min(1, Math.min(sweep, 1 - sweep) * 8);
    }

    const drift = (1 - align) * 0.06;
    const lift = 0.55 + 0.35 * align;

    for (let i = 0; i < COUNT; i++) {
      const i3 = i * 3;
      const ph = phase[i];
      const dx = drift * Math.sin(time * 0.3 + ph);
      const dy = drift * Math.sin(time * 0.27 + ph * 1.7);
      const dz = drift * Math.cos(time * 0.24 + ph * 0.6);

      const fx = face[i3];
      const fy = face[i3 + 1];
      const fz = face[i3 + 2];
      positions[i3] = scatter[i3] + dx + (fx - scatter[i3] - dx) * align;
      positions[i3 + 1] = scatter[i3 + 1] + dy + (fy - scatter[i3 + 1] - dy) * align;
      positions[i3 + 2] = scatter[i3 + 2] + dz + (fz - scatter[i3 + 2] - dz) * align;

      // Liveness: brighten points the scan line passes, then let them fade.
      let k = intensity[i];
      if (scanOn > 0 && Math.abs(fy - scanY) < 0.1) k = 1;
      else k = Math.max(0, k - dt * 2.5);
      intensity[i] = k;

      const r = base[i3] * lift;
      const g = base[i3 + 1] * lift;
      const b = base[i3 + 2] * lift;
      colors[i3] = r + (bright.r - r) * k;
      colors[i3 + 1] = g + (bright.g - g) * k;
      colors[i3 + 2] = b + (bright.b - b) * k;
    }

    const geometry = data.cloudGeometry;
    geometry.attributes.position.needsUpdate = true;
    geometry.attributes.color.needsUpdate = true;

    // Head pose: yaw straightens as alignment completes; sways gently once matched.
    if (group.current) {
      const sway = reduced ? 0 : 0.12 * Math.sin(time / 3) * match;
      group.current.rotation.y = 0.35 * (1 - align) + sway;
    }

    if (scan.current) {
      scan.current.position.y = scanY;
      const m = scan.current.material as THREE.LineBasicMaterial;
      m.opacity = 0.85 * scanOn;
      scan.current.visible = scanOn > 0;
    }

    // Match: landmarks grow and turn amber, the graph and ring draw in.
    if (marks.current) {
      const m = marks.current.material as THREE.PointsMaterial;
      m.size = 0.04 + 0.05 * match;
      m.opacity = match;
      m.color.copy(cyan).lerp(amber, match);
      marks.current.visible = match > 0;
    }
    if (graph.current) {
      const m = graph.current.material as THREE.LineBasicMaterial;
      m.opacity = 0.9 * match;
      graph.current.visible = match > 0;
    }
    if (ring.current) {
      const m = ring.current.material as THREE.LineBasicMaterial;
      m.opacity = 0.6 * match;
      ring.current.geometry.setDrawRange(0, Math.round((RING_SEGMENTS + 1) * match));
      ring.current.visible = match > 0;
    }

    settled.current = true;
  });

  return (
    <group ref={group}>
      <points ref={cloud} geometry={data.cloudGeometry} frustumCulled={false}>
        <pointsMaterial
          size={0.035}
          sizeAttenuation
          vertexColors
          transparent
          opacity={0.9}
          depthWrite={false}
        />
      </points>

      {/* @ts-expect-error -- r3f's `line` element collides with the SVG line type; the ref is a THREE.Line */}
      <line ref={scan} geometry={data.scanGeometry} visible={false}>
        <lineBasicMaterial color={SCENE_COLORS.signalBright} transparent opacity={0} depthWrite={false} />
      </line>

      <points ref={marks} geometry={data.marksGeometry} visible={false} frustumCulled={false}>
        <pointsMaterial
          size={0.04}
          sizeAttenuation
          color={SCENE_COLORS.signal}
          transparent
          opacity={0}
          depthWrite={false}
        />
      </points>

      <lineSegments ref={graph} geometry={data.graphGeometry} visible={false}>
        <lineBasicMaterial color={SCENE_COLORS.verdict} transparent opacity={0} depthWrite={false} />
      </lineSegments>

      {/* @ts-expect-error -- see above */}
      <line ref={ring} geometry={data.ringGeometry} visible={false}>
        <lineBasicMaterial color={SCENE_COLORS.verdict} transparent opacity={0} depthWrite={false} />
      </line>
    </group>
  );
}
