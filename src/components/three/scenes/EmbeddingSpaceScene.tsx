"use client";

/**
 * EmbeddingSpaceScene — a probe embedding finding its match.
 *
 * ~2500 points form a soft gaussian cloud (the embedding space) in dim ink-3
 * with a few cyan-tinted points, turning slowly about y. A single bright
 * probe point emerges at the right edge, a reference point appears on the
 * left, a thin line links them and the probe travels along it until it sits
 * ~0.5 from the reference. A translucent sphere and a camera-facing ring then
 * grow around the reference — the threshold radius — and, as the probe is
 * found inside it, the pair, the line, the sphere and the ring switch to
 * verdict amber.
 *
 * Progress windows:
 *   0.00 – 0.30  Embed: cloud fades in, probe emerges at (1.7, 0.4).
 *   0.30 – 0.60  Match: reference appears, line draws, probe travels.
 *   0.60 – 0.92  Threshold: sphere + ring grow around the reference.
 *   0.92 – 1.00  Verdict: everything that matters turns amber.
 *
 * Idle (not pinned): final matched state, cloud turning slowly.
 * Reduced motion: final matched state at a fixed angle, drawn once.
 */

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { SCENE_COLORS, window01, type SceneProps } from "./types";

const COUNT = 2500;
const SIGMA = 1.1;
const CLIP_RADIUS = 2.4;
const CYAN_SHARE = 0.08;
const THRESHOLD = 0.55;
const MATCH_DISTANCE = 0.5;
const SPIN = 0.12; // rad/s at full progress
const IDLE_SPIN = 0.05; // rad/s when the section is not pinned
const REST_ANGLE = 0.6; // fixed angle for reduced motion

const PROBE_START = new THREE.Vector3(1.7, 0.4, 0);
const REFERENCE = new THREE.Vector3(-1.3, -0.2, 0);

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

function buildCloud() {
  const rand = mulberry32(2024);
  const positions = new Float32Array(COUNT * 3);
  const colors = new Float32Array(COUNT * 3);
  const ink3 = new THREE.Color(SCENE_COLORS.ink3);
  const signal = new THREE.Color(SCENE_COLORS.signal);
  const tint = new THREE.Color();

  // Box–Muller gaussian, rejection-clipped to the radius.
  const gauss = () => {
    const u = Math.max(rand(), 1e-9);
    const v = rand();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };

  for (let i = 0; i < COUNT; i++) {
    let x = 0;
    let y = 0;
    let z = 0;
    do {
      x = gauss() * SIGMA;
      y = gauss() * SIGMA * 0.85;
      z = gauss() * SIGMA;
    } while (x * x + y * y + z * z > CLIP_RADIUS * CLIP_RADIUS);
    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    const cyan = rand() < CYAN_SHARE;
    tint.copy(ink3);
    if (cyan) tint.lerp(signal, 0.75);
    else tint.multiplyScalar(0.7 + 0.3 * rand());
    colors[i * 3] = tint.r;
    colors[i * 3 + 1] = tint.g;
    colors[i * 3 + 2] = tint.b;
  }

  return { positions, colors };
}

export default function EmbeddingSpaceScene({ progress, idle, reduced }: SceneProps) {
  const invalidate = useThree((s) => s.invalidate);
  const cloudGroup = useRef<THREE.Group>(null);
  const cloud = useRef<THREE.Points>(null);
  const probe = useRef<THREE.Points>(null);
  const reference = useRef<THREE.Points>(null);
  const link = useRef<THREE.Line>(null);
  const sphere = useRef<THREE.Mesh>(null);
  const ring = useRef<THREE.Mesh>(null);
  const angle = useRef(REST_ANGLE);
  const settled = useRef(false);

  const data = useMemo(() => {
    const { positions, colors } = buildCloud();
    const cloudGeometry = new THREE.BufferGeometry();
    cloudGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    cloudGeometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const pointGeometry = (v: THREE.Vector3) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(new Float32Array([v.x, v.y, v.z]), 3));
      return g;
    };
    const probeGeometry = pointGeometry(PROBE_START);
    const referenceGeometry = pointGeometry(REFERENCE);

    const linePositions = new Float32Array([
      PROBE_START.x,
      PROBE_START.y,
      PROBE_START.z,
      REFERENCE.x,
      REFERENCE.y,
      REFERENCE.z,
    ]);
    const lineGeometry = new THREE.BufferGeometry();
    lineGeometry.setAttribute("position", new THREE.BufferAttribute(linePositions, 3));

    const sphereGeometry = new THREE.SphereGeometry(THRESHOLD, 32, 24);
    const ringGeometry = new THREE.RingGeometry(THRESHOLD - 0.012, THRESHOLD, 96);

    return {
      cloudGeometry,
      probeGeometry,
      referenceGeometry,
      lineGeometry,
      linePositions,
      sphereGeometry,
      ringGeometry,
      cyan: new THREE.Color(SCENE_COLORS.signal),
      bright: new THREE.Color(SCENE_COLORS.signalBright),
      amber: new THREE.Color(SCENE_COLORS.verdict),
      amberBright: new THREE.Color(SCENE_COLORS.verdictBright),
      // Where the probe stops: MATCH_DISTANCE short of the reference.
      probeEnd: REFERENCE.clone().add(
        PROBE_START.clone().sub(REFERENCE).normalize().multiplyScalar(MATCH_DISTANCE),
      ),
      probePos: PROBE_START.clone(),
    };
  }, []);

  useEffect(() => {
    return () => {
      data.cloudGeometry.dispose();
      data.probeGeometry.dispose();
      data.referenceGeometry.dispose();
      data.lineGeometry.dispose();
      data.sphereGeometry.dispose();
      data.ringGeometry.dispose();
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

    const embed = window01(p, 0, 0.3);
    const probeIn = window01(p, 0.08, 0.3);
    const refIn = window01(p, 0.3, 0.42);
    const lineIn = window01(p, 0.36, 0.48);
    const travel = window01(p, 0.44, 0.62);
    const threshold = window01(p, 0.62, 0.86);
    const verdict = window01(p, 0.9, 0.98);

    const { cyan, bright, amber, amberBright, probePos, probeEnd, linePositions } = data;

    // Cloud: fades in during Embed; turns about y at a rate that grows with progress.
    if (cloudGroup.current) {
      if (reduced) angle.current = REST_ANGLE;
      else if (idle) angle.current += IDLE_SPIN * dt;
      else angle.current += SPIN * (p * p * (3 - 2 * p)) * dt;
      cloudGroup.current.rotation.y = angle.current;
    }
    if (cloud.current) {
      const m = cloud.current.material as THREE.PointsMaterial;
      m.opacity = 0.55 * embed;
    }

    // Probe: emerges at the right edge, then travels toward the reference.
    probePos.copy(PROBE_START).lerp(probeEnd, travel);
    if (probe.current) {
      probe.current.position.copy(probePos).sub(PROBE_START);
      const m = probe.current.material as THREE.PointsMaterial;
      m.size = 0.1 * (0.3 + 0.7 * probeIn) + 0.02 * (reduced ? 0 : Math.sin(time * 2) * 0.5 + 0.5) * (1 - verdict);
      m.opacity = probeIn;
      m.color.copy(bright).lerp(amberBright, verdict);
      probe.current.visible = probeIn > 0;
    }

    if (reference.current) {
      const m = reference.current.material as THREE.PointsMaterial;
      m.size = 0.1 * (0.3 + 0.7 * refIn);
      m.opacity = refIn;
      m.color.copy(bright).lerp(amberBright, verdict);
      reference.current.visible = refIn > 0;
    }

    // Line: draws from the probe toward the reference, then follows the probe.
    if (link.current) {
      const ax = probePos.x;
      const ay = probePos.y;
      const az = probePos.z;
      linePositions[0] = ax;
      linePositions[1] = ay;
      linePositions[2] = az;
      linePositions[3] = ax + (REFERENCE.x - ax) * lineIn;
      linePositions[4] = ay + (REFERENCE.y - ay) * lineIn;
      linePositions[5] = az + (REFERENCE.z - az) * lineIn;
      data.lineGeometry.attributes.position.needsUpdate = true;
      const m = link.current.material as THREE.LineBasicMaterial;
      m.opacity = 0.7 * lineIn;
      m.color.copy(cyan).lerp(amber, verdict);
      link.current.visible = lineIn > 0;
    }

    // Threshold: sphere and ring grow around the reference, then turn amber.
    const grow = 0.02 + 0.98 * threshold;
    if (sphere.current) {
      sphere.current.scale.setScalar(grow);
      const m = sphere.current.material as THREE.MeshBasicMaterial;
      m.opacity = 0.08 * threshold;
      m.color.copy(cyan).lerp(amber, verdict);
      sphere.current.visible = threshold > 0;
    }
    if (ring.current) {
      ring.current.scale.setScalar(grow);
      const m = ring.current.material as THREE.MeshBasicMaterial;
      m.opacity = (0.55 + 0.35 * verdict) * threshold;
      m.color.copy(cyan).lerp(amber, verdict);
      ring.current.visible = threshold > 0;
    }

    settled.current = true;
  });

  return (
    <group>
      <group ref={cloudGroup}>
        <points ref={cloud} geometry={data.cloudGeometry} frustumCulled={false}>
          <pointsMaterial
            size={0.028}
            sizeAttenuation
            vertexColors
            transparent
            opacity={0}
            depthWrite={false}
          />
        </points>
      </group>

      {/* @ts-expect-error -- r3f's `line` element collides with the SVG line type; the ref is a THREE.Line */}
      <line ref={link} geometry={data.lineGeometry} visible={false}>
        <lineBasicMaterial color={SCENE_COLORS.signal} transparent opacity={0} depthWrite={false} />
      </line>

      <mesh ref={sphere} geometry={data.sphereGeometry} position={REFERENCE} visible={false}>
        <meshBasicMaterial color={SCENE_COLORS.signal} transparent opacity={0} depthWrite={false} />
      </mesh>

      <mesh ref={ring} geometry={data.ringGeometry} position={REFERENCE} visible={false}>
        <meshBasicMaterial
          color={SCENE_COLORS.signal}
          transparent
          opacity={0}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      <points ref={reference} geometry={data.referenceGeometry} visible={false} frustumCulled={false}>
        <pointsMaterial
          size={0.1}
          sizeAttenuation
          color={SCENE_COLORS.signalBright}
          transparent
          opacity={0}
          depthWrite={false}
        />
      </points>

      <points ref={probe} geometry={data.probeGeometry} visible={false} frustumCulled={false}>
        <pointsMaterial
          size={0.1}
          sizeAttenuation
          color={SCENE_COLORS.signalBright}
          transparent
          opacity={0}
          depthWrite={false}
        />
      </points>
    </group>
  );
}
