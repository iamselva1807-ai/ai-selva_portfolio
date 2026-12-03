"use client";

/**
 * MatteScene — one selfie becoming a soft alpha matte.
 *
 * A head-and-shoulders figure and a cluttered background begin as one grey
 * field of points, indistinguishable like pixels in a photo (capture). The
 * person brightens while the background dims and falls back in depth as the
 * group turns to show the separation (semantic head). A band of points along
 * the boundary and a few flyaway hair strands light up cyan at varying
 * strength — the partly transparent edge a hard mask would cut off (detail
 * branch). Finally the background spreads out of focus and the edge turns
 * verdict amber: the matte is done and the composite is clean (composite).
 *
 * Progress windows:
 *   0.00 – 0.25  Capture: person and background share one grey tone.
 *   0.25 – 0.50  Semantic head: person → white, background dims, recedes; yaw 0 → -0.35.
 *   0.50 – 0.75  Detail branch: edge band lights cyan, hair strands grow from the crown.
 *   0.75 – 1.00  Composite: background defocuses, yaw returns, edge → amber.
 *
 * Idle (not pinned): final state with a slow ±0.1 rad sway.
 * Reduced motion: final state, drawn once.
 */

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { SCENE_COLORS, window01, type SceneProps } from "./types";

const N_PERSON = 2000;
const N_EDGE = 650;
const N_BG = 1500;
const STRANDS = 9;
const STRAND_PTS = 28;
const N_HAIR = STRANDS * STRAND_PTS;

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const HEAD = { cx: 0, cy: 0.62, rx: 0.5, ry: 0.64 };
const BODY = { cx: 0, cy: -1.95, rx: 1.5, ry: 1.6 };
const BOTTOM = -1.8;

/** Is (x, y) inside the head-and-shoulders silhouette? */
function inPerson(x: number, y: number): boolean {
  if (y < BOTTOM) return false;
  const hx = (x - HEAD.cx) / HEAD.rx;
  const hy = (y - HEAD.cy) / HEAD.ry;
  if (hx * hx + hy * hy <= 1) return true;
  if (Math.abs(x) <= 0.2 && y <= 0.1 && y >= -0.35) return true;
  const bx = (x - BODY.cx) / BODY.rx;
  const by = (y - BODY.cy) / BODY.ry;
  return y <= -0.2 && bx * bx + by * by <= 1;
}

/** A gentle 3D bulge so the figure reads as a volume when the group turns. */
function depth(x: number, y: number): number {
  const hx = (x - HEAD.cx) / HEAD.rx;
  const hy = (y - HEAD.cy) / HEAD.ry;
  const h = 1 - hx * hx - hy * hy;
  if (h > 0) return 0.32 * Math.sqrt(h);
  const b = 1 - (x / BODY.rx) ** 2;
  return b > 0 ? 0.18 * Math.sqrt(b) : 0;
}

function build() {
  const rnd = mulberry32(1807);

  // Person: uniform fill of the silhouette.
  const person: number[] = [];
  while (person.length < N_PERSON * 3) {
    const x = (rnd() * 2 - 1) * 1.5;
    const y = BOTTOM + rnd() * 3.1;
    if (inPerson(x, y)) person.push(x, y, depth(x, y));
  }

  // Edge band: points whose small neighbourhood crosses the boundary; each
  // carries a softness (how far inside it is) used as its glow strength.
  const edge: number[] = [];
  const soft: number[] = [];
  const R = 0.07;
  while (edge.length < N_EDGE * 3) {
    const x = (rnd() * 2 - 1) * 1.55;
    const y = BOTTOM + rnd() * 3.15;
    if (y < BOTTOM + 0.02) continue;
    const here = inPerson(x, y);
    let crosses = false;
    for (let k = 0; k < 8 && !crosses; k++) {
      const a = (k / 8) * Math.PI * 2;
      if (inPerson(x + Math.cos(a) * R, y + Math.sin(a) * R) !== here) crosses = true;
    }
    if (!crosses) continue;
    edge.push(x, y, depth(x, y) + 0.02);
    soft.push(here ? 0.75 + rnd() * 0.25 : 0.3 + rnd() * 0.35);
  }

  // Hair: strands curving up and out from the crown, revealed tip-last.
  const hair: number[] = [];
  const hairT: number[] = [];
  for (let s = 0; s < STRANDS; s++) {
    const a = Math.PI * (0.2 + 0.6 * (s / (STRANDS - 1))) + (rnd() - 0.5) * 0.12;
    const bx = HEAD.cx + Math.cos(a) * HEAD.rx * 0.95;
    const by = HEAD.cy + Math.sin(a) * HEAD.ry * 0.95;
    const len = 0.22 + rnd() * 0.2;
    const curl = (rnd() - 0.5) * 0.6;
    for (let k = 0; k < STRAND_PTS; k++) {
      const t = k / (STRAND_PTS - 1);
      const ang = a + curl * t;
      hair.push(bx + Math.cos(ang) * len * t, by + Math.sin(ang) * len * t, 0.05);
      hairT.push(t);
    }
  }

  // Background clutter: points along a few lines and box outlines on a plane
  // behind the person, like shelves, a window frame and a door.
  const bg: number[] = [];
  const bgJitter: number[] = [];
  const segs: [number, number, number, number][] = [
    [-2.3, 1.3, 2.3, 1.3], [-2.3, 0.4, -0.9, 0.4], [0.9, -0.2, 2.3, -0.2],
    [-1.6, -1.9, -1.6, 1.9], [1.7, -1.9, 1.7, 1.9], [-2.3, -0.9, -1.0, -0.9],
    [1.0, 0.7, 2.3, 0.7], [-1.1, 1.9, -1.1, 0.4], [1.2, 1.9, 1.2, 0.7],
    [-2.3, 1.75, 2.3, 1.75],
  ];
  while (bg.length < N_BG * 3) {
    const [x1, y1, x2, y2] = segs[Math.floor(rnd() * segs.length)];
    const t = rnd();
    const x = x1 + (x2 - x1) * t + (rnd() - 0.5) * 0.05;
    const y = y1 + (y2 - y1) * t + (rnd() - 0.5) * 0.05;
    bg.push(x, y, -0.35);
    bgJitter.push((rnd() - 0.5) * 2, (rnd() - 0.5) * 2, (rnd() - 0.5) * 2);
  }

  return {
    person: new Float32Array(person),
    edge: new Float32Array(edge),
    soft: new Float32Array(soft),
    hair: new Float32Array(hair),
    hairT: new Float32Array(hairT),
    bg: new Float32Array(bg),
    bgJitter: new Float32Array(bgJitter),
  };
}

export default function MatteScene({ progress, idle, reduced }: SceneProps) {
  const invalidate = useThree((s) => s.invalidate);
  const group = useRef<THREE.Group>(null);
  const bgPoints = useRef<THREE.Points>(null);
  const settled = useRef(false);

  const data = useMemo(() => {
    const a = build();
    const nFg = N_PERSON + N_EDGE + N_HAIR;
    const fgPos = new Float32Array(nFg * 3);
    fgPos.set(a.person, 0);
    fgPos.set(a.edge, N_PERSON * 3);
    fgPos.set(a.hair, (N_PERSON + N_EDGE) * 3);
    const fgCol = new Float32Array(nFg * 3);
    const fg = new THREE.BufferGeometry();
    fg.setAttribute("position", new THREE.BufferAttribute(fgPos, 3));
    fg.setAttribute("color", new THREE.BufferAttribute(fgCol, 3));

    const bgPos = new Float32Array(a.bg);
    const bgCol = new Float32Array(N_BG * 3);
    const bg = new THREE.BufferGeometry();
    bg.setAttribute("position", new THREE.BufferAttribute(bgPos, 3));
    bg.setAttribute("color", new THREE.BufferAttribute(bgCol, 3));

    const c = (h: string) => new THREE.Color(h);
    return {
      ...a, nFg, fgCol, fg, bgPos, bgCol, bgGeo: bg,
      grey: c(SCENE_COLORS.ink3), white: c(SCENE_COLORS.ink),
      cyan: c(SCENE_COLORS.signalBright), amber: c(SCENE_COLORS.verdict),
      tmp: new THREE.Color(),
    };
  }, []);

  useEffect(() => () => {
    data.fg.dispose();
    data.bgGeo.dispose();
  }, [data]);

  useEffect(() => {
    settled.current = false;
    invalidate();
  }, [idle, reduced, invalidate]);

  useFrame((state) => {
    if (reduced && settled.current) return;
    const p = idle || reduced ? 1 : Math.min(1, Math.max(0, progress.current));
    const time = reduced ? 0 : state.clock.elapsedTime;

    const seg = window01(p, 0.25, 0.5);
    const detail = window01(p, 0.5, 0.72);
    const comp = window01(p, 0.75, 1);
    const { grey, white, cyan, amber, tmp, fgCol, bgCol, bgPos, bg, bgJitter, soft, hairT } = data;

    // Person: grey like the background until the semantic head separates it.
    const personTone = tmp.copy(grey).multiplyScalar(0.9).lerp(white, seg);
    for (let i = 0; i < N_PERSON; i++) {
      fgCol[i * 3] = personTone.r;
      fgCol[i * 3 + 1] = personTone.g;
      fgCol[i * 3 + 2] = personTone.b;
    }

    // Edge band: follows the person, then glows by its softness; amber at the end.
    const edgeHue = new THREE.Color().copy(cyan).lerp(amber, comp);
    const base = new THREE.Color().copy(grey).multiplyScalar(0.9).lerp(white, seg);
    for (let k = 0; k < N_EDGE; k++) {
      const i = N_PERSON + k;
      const glow = detail * soft[k];
      tmp.copy(base).lerp(edgeHue, detail).multiplyScalar(1 - detail + glow);
      fgCol[i * 3] = tmp.r;
      fgCol[i * 3 + 1] = tmp.g;
      fgCol[i * 3 + 2] = tmp.b;
    }

    // Hair strands grow from the crown during the detail window.
    for (let k = 0; k < N_HAIR; k++) {
      const i = N_PERSON + N_EDGE + k;
      const shown = detail >= hairT[k] ? 1 : 0;
      tmp.copy(edgeHue).multiplyScalar(shown * (0.95 - 0.5 * hairT[k]));
      fgCol[i * 3] = tmp.r;
      fgCol[i * 3 + 1] = tmp.g;
      fgCol[i * 3 + 2] = tmp.b;
    }
    data.fg.attributes.color.needsUpdate = true;

    // Background: dims and recedes with segmentation, then spreads out of focus.
    const dim = (0.9 - 0.62 * seg) * (1 - 0.35 * comp);
    const recede = -0.35 - 0.9 * seg;
    for (let i = 0; i < N_BG; i++) {
      const i3 = i * 3;
      bgPos[i3] = bg[i3] * (1 + 0.06 * comp) + bgJitter[i3] * 0.14 * comp;
      bgPos[i3 + 1] = bg[i3 + 1] * (1 + 0.06 * comp) + bgJitter[i3 + 1] * 0.14 * comp;
      bgPos[i3 + 2] = recede + bgJitter[i3 + 2] * 0.2 * comp;
      bgCol[i3] = grey.r * dim;
      bgCol[i3 + 1] = grey.g * dim;
      bgCol[i3 + 2] = grey.b * dim;
    }
    data.bgGeo.attributes.position.needsUpdate = true;
    data.bgGeo.attributes.color.needsUpdate = true;
    if (bgPoints.current) {
      (bgPoints.current.material as THREE.PointsMaterial).size = 0.03 + 0.05 * comp;
    }

    // Turn to show the depth separation, then face the camera again.
    if (group.current) {
      const turn = -0.35 * seg * (1 - comp);
      const sway = reduced ? 0 : 0.1 * Math.sin(time / 3) * comp;
      group.current.rotation.y = turn + sway;
    }

    settled.current = true;
  });

  return (
    <group ref={group} position={[0, 0.05, 0]}>
      <points ref={bgPoints} geometry={data.bgGeo} frustumCulled={false}>
        <pointsMaterial size={0.03} sizeAttenuation vertexColors transparent opacity={0.9} depthWrite={false} />
      </points>
      <points geometry={data.fg} frustumCulled={false}>
        <pointsMaterial size={0.032} sizeAttenuation vertexColors transparent opacity={0.95} depthWrite={false} />
      </points>
    </group>
  );
}
