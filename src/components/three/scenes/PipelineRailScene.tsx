"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { SCENE_COLORS, type SceneProps } from "./types";

/**
 * PipelineRailScene — the seven stages of the face-verification pipeline as
 * stations on a curved rail. A single request (the cyan traveller) moves
 * along an S-curve from Capture to Response; every station it passes turns
 * cyan and the rail behind it lights, the station it is at swells to 1.6×,
 * and the final station turns verdict amber with one expanding ring.
 *
 * Progress windows (match the chapter's beats, which switch at k/7 · 0.9):
 *   0.000 → 0.771   traveller runs the rail; station k is reached at k/7 · 0.9
 *   0.771 → 0.930   traveller rests at Response, still cyan
 *   0.930 → 1.000   Response turns amber and a ring expands once
 *   throughout      the whole rail yaws from −0.25 to +0.25 rad so the curve
 *                   reads in depth (the camera never moves)
 *
 * Idle (not pinned): everything lit, traveller at the end, slow yaw sway.
 * Reduced motion: final state drawn once, no animation.
 */

export const PIPELINE_STAGES = [
  "Capture",
  "Detect & align",
  "Liveness gate",
  "Embed",
  "Match",
  "Calibrated decision",
  "Response",
] as const;

const STATIONS = PIPELINE_STAGES.length;
const RAIL_SAMPLES = 240;
const TRAIL_SAMPLES = 40;
const TRAIL_LENGTH = 0.09; // in arc fraction (0..1)
/** Progress at which the traveller arrives at the last station. */
const RUN_END = ((STATIONS - 1) / STATIONS) * 0.9;
/** Progress at which the Response station turns amber. */
const VERDICT_AT = 0.93;

const CONTROL_POINTS: [number, number, number][] = [
  [-2.1, -0.35, -0.3],
  [-1.4, 0.45, 0.4],
  [-0.7, 0.1, -0.7],
  [0.0, -0.45, 0.2],
  [0.7, 0.4, 0.5],
  [1.4, -0.1, -0.8],
  [2.1, 0.3, -0.1],
];

const C_INK3 = new THREE.Color(SCENE_COLORS.ink3);
const C_INK4 = new THREE.Color("#4a5160");
const C_SIGNAL = new THREE.Color(SCENE_COLORS.signal);
const C_SIGNAL_BRIGHT = new THREE.Color(SCENE_COLORS.signalBright);
const C_SIGNAL_DEEP = new THREE.Color(SCENE_COLORS.signalDeep);
const C_VERDICT = new THREE.Color(SCENE_COLORS.verdict);
const C_VERDICT_BRIGHT = new THREE.Color(SCENE_COLORS.verdictBright);
const C_VOID = new THREE.Color(SCENE_COLORS.void);

const smooth = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

export default function PipelineRailScene({ progress, idle, reduced }: SceneProps) {
  const groupRef = useRef<THREE.Group>(null);
  const stationsRef = useRef<THREE.InstancedMesh>(null);
  const litRailRef = useRef<THREE.Line>(null);
  const travellerRef = useRef<THREE.Points>(null);
  const trailRef = useRef<THREE.Line>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  // Smoothed arc position and the moment the verdict fired (seconds).
  const shownT = useRef(idle || reduced ? 1 : 0);
  const verdictAt = useRef<number | null>(null);
  const settled = useRef(false);

  const data = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      CONTROL_POINTS.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
      false,
      "catmullrom",
      0.5,
    );

    // The rail, sampled uniformly by arc length.
    const railPositions = new Float32Array(RAIL_SAMPLES * 3);
    const v = new THREE.Vector3();
    for (let i = 0; i < RAIL_SAMPLES; i++) {
      curve.getPointAt(i / (RAIL_SAMPLES - 1), v);
      railPositions.set([v.x, v.y, v.z], i * 3);
    }
    const railGeo = new THREE.BufferGeometry();
    railGeo.setAttribute("position", new THREE.BufferAttribute(railPositions, 3));

    const litGeo = new THREE.BufferGeometry();
    litGeo.setAttribute("position", new THREE.BufferAttribute(railPositions.slice(), 3));
    litGeo.setDrawRange(0, 0);

    // Station anchors, evenly spaced along the arc.
    const stationPoints = Array.from({ length: STATIONS }, (_, k) =>
      curve.getPointAt(k / (STATIONS - 1)).clone(),
    );

    // Traveller (one point) and its trail (vertex colours fade to the void).
    const travellerGeo = new THREE.BufferGeometry();
    travellerGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(3), 3));

    const trailPositions = new Float32Array(TRAIL_SAMPLES * 3);
    const trailColors = new Float32Array(TRAIL_SAMPLES * 3);
    const c = new THREE.Color();
    for (let i = 0; i < TRAIL_SAMPLES; i++) {
      // i = 0 is at the traveller (bright), the tail dissolves into the void.
      const f = 1 - i / (TRAIL_SAMPLES - 1);
      c.copy(C_VOID).lerp(C_SIGNAL, smooth(f));
      trailColors.set([c.r, c.g, c.b], i * 3);
    }
    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute("position", new THREE.BufferAttribute(trailPositions, 3));
    trailGeo.setAttribute("color", new THREE.BufferAttribute(trailColors, 3));

    return { curve, railGeo, litGeo, stationPoints, travellerGeo, trailGeo };
  }, []);

  const materials = useMemo(
    () => ({
      rail: new THREE.LineBasicMaterial({ color: C_INK3, transparent: true, opacity: 0.5, depthWrite: false }),
      lit: new THREE.LineBasicMaterial({ color: C_SIGNAL_DEEP, transparent: true, opacity: 0.9, depthWrite: false }),
      trail: new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false }),
      traveller: new THREE.PointsMaterial({
        color: C_SIGNAL_BRIGHT,
        size: 0.12,
        sizeAttenuation: true,
        transparent: true,
        depthWrite: false,
      }),
      station: new THREE.MeshBasicMaterial({ toneMapped: false }),
      ring: new THREE.MeshBasicMaterial({
        color: C_VERDICT_BRIGHT,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    }),
    [],
  );

  const stationGeo = useMemo(() => new THREE.OctahedronGeometry(0.09, 0), []);
  const ringGeo = useMemo(() => new THREE.RingGeometry(0.16, 0.175, 48), []);

  const scratch = useMemo(
    () => ({ m: new THREE.Matrix4(), q: new THREE.Quaternion(), s: new THREE.Vector3(), p: new THREE.Vector3(), c: new THREE.Color() }),
    [],
  );

  useFrame(({ clock }, dt) => {
    if (reduced && settled.current) return;

    const group = groupRef.current;
    const stations = stationsRef.current;
    const litRail = litRailRef.current;
    const traveller = travellerRef.current;
    const trail = trailRef.current;
    const ring = ringRef.current;
    if (!group || !stations || !litRail || !traveller || !trail || !ring) return;

    const p = idle || reduced ? 1 : Math.min(1, Math.max(0, progress.current));
    const time = clock.getElapsedTime();

    // Arc position: linear in progress so station k lands exactly on beat k,
    // then eased over time so scroll jitter never shows.
    const targetT = Math.min(1, p / RUN_END);
    if (reduced) shownT.current = targetT;
    else shownT.current += (targetT - shownT.current) * (1 - Math.exp(-Math.min(dt, 0.1) * 7));
    const t = shownT.current;

    // Yaw: scrubbed when pinned, a slow sway when idle, fixed when reduced.
    group.rotation.y = reduced
      ? 0.25
      : idle
        ? 0.2 * Math.sin(time * 0.3)
        : -0.25 + 0.5 * smooth(p);

    // Traveller and trail.
    data.curve.getPointAt(t, scratch.p);
    const tp = traveller.geometry.attributes.position as THREE.BufferAttribute;
    tp.setXYZ(0, scratch.p.x, scratch.p.y, scratch.p.z);
    tp.needsUpdate = true;

    const trailPos = trail.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < TRAIL_SAMPLES; i++) {
      const u = Math.max(0, t - (i / (TRAIL_SAMPLES - 1)) * TRAIL_LENGTH);
      data.curve.getPointAt(u, scratch.p);
      trailPos.setXYZ(i, scratch.p.x, scratch.p.y, scratch.p.z);
    }
    trailPos.needsUpdate = true;
    materials.trail.opacity = t > 0.002 ? 0.9 : 0;

    // Lit rail behind the traveller.
    litRail.geometry.setDrawRange(0, Math.max(0, Math.round(t * (RAIL_SAMPLES - 1)) + 1));

    // Stations: colour by reached / current / verdict, scale by proximity.
    const verdict = p >= VERDICT_AT;
    const spacing = 1 / (STATIONS - 1);
    for (let k = 0; k < STATIONS; k++) {
      const tk = k * spacing;
      const reached = t >= tk - 0.004;
      const near = 1 - smooth(Math.abs(t - tk) / (spacing * 0.45));
      const isLast = k === STATIONS - 1;
      const amber = isLast && verdict;

      if (amber) scratch.c.copy(C_VERDICT).lerp(C_VERDICT_BRIGHT, near);
      else if (reached) scratch.c.copy(C_SIGNAL).lerp(C_SIGNAL_BRIGHT, near);
      else scratch.c.copy(C_INK4);
      stations.setColorAt(k, scratch.c);

      const scale = 1 + 0.6 * near;
      scratch.s.setScalar(scale);
      // A slow spin on the current station only; none at all under reduced motion.
      const spin = reduced ? 0 : near * time * 0.6;
      scratch.q.setFromEuler(new THREE.Euler(0, spin, 0));
      scratch.m.compose(data.stationPoints[k], scratch.q, scratch.s);
      stations.setMatrixAt(k, scratch.m);
    }
    stations.instanceMatrix.needsUpdate = true;
    if (stations.instanceColor) stations.instanceColor.needsUpdate = true;

    // Verdict ring: expands once from the last station, then stays gone.
    const last = data.stationPoints[STATIONS - 1];
    ring.position.copy(last);
    if (verdict) {
      if (verdictAt.current === null) verdictAt.current = time;
      const age = reduced ? 1 : (time - verdictAt.current) / 0.9;
      const e = smooth(age);
      ring.scale.setScalar(1 + 2.2 * e);
      materials.ring.opacity = reduced ? 0.35 : 0.8 * (1 - e);
    } else {
      verdictAt.current = null;
      materials.ring.opacity = 0;
    }

    if (reduced) settled.current = true;
  });

  return (
    <group ref={groupRef}>
      {/* The rail */}
      <primitive object={useMemo(() => new THREE.Line(data.railGeo, materials.rail), [data, materials])} />
      {/* The lit rail behind the traveller */}
      <primitive ref={litRailRef} object={useMemo(() => new THREE.Line(data.litGeo, materials.lit), [data, materials])} />
      {/* Trail */}
      <primitive ref={trailRef} object={useMemo(() => new THREE.Line(data.trailGeo, materials.trail), [data, materials])} />
      {/* Stations */}
      <instancedMesh ref={stationsRef} args={[stationGeo, materials.station, STATIONS]} frustumCulled={false} />
      {/* Traveller */}
      <points ref={travellerRef} geometry={data.travellerGeo} material={materials.traveller} frustumCulled={false} />
      {/* Verdict ring */}
      <mesh ref={ringRef} geometry={ringGeo} material={materials.ring} frustumCulled={false} />
    </group>
  );
}
