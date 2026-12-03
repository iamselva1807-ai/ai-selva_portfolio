"use client";

/**
 * DocumentUnfoldScene — a scanned land record becomes a structured, scored
 * record. Everything is flat/unlit: one page plane with a hairline edge and
 * faint text lines, three OCR boxes, a small database cylinder and three
 * dashed cross-check lines.
 *
 * Progress windows (beats sit at 0, 0.225, 0.45, 0.675; verdict after 0.92):
 *   0.00–0.25  Intake — the page lies almost flat, low in frame, then rises
 *              and tilts up to face the camera.
 *   0.25–0.50  Field extraction — three cyan boxes fade in over text regions,
 *              lift off the page along +z, then glide right into a column.
 *   0.50–0.75  Source cross-check — a database cylinder appears low-right and
 *              three dashed lines draw from it to the boxes' end markers.
 *   0.75–1.00  Field-level scoring — the top and bottom boxes fill cyan with a
 *              solid dot; the middle box turns verdict amber with a hollow
 *              circle: the one field that does not match the source.
 * Idle rests at progress 1 with the page hovering ±0.03 at 0.3 Hz; reduced
 * motion draws the final state once and never animates.
 */

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SCENE_COLORS, window01, type SceneProps } from "./types";

const PAGE_W = 2.0;
const PAGE_H = 2.7;
const BOX_W = 1.4;
const BOX_H = 0.28;
const MARK_X = 0.82; // end marker, just past the box's right edge (local)
const TEXT_LINES = 14;
const TEXT_LEFT = -0.8;
const BOX_LINES = [3, 6, 9]; // which text lines the OCR boxes sit on
const COLUMN = [
  new THREE.Vector3(1.55, 0.9, 0.9),
  new THREE.Vector3(1.55, 0.3, 0.9),
  new THREE.Vector3(1.55, -0.3, 0.9),
];
const DB_POS = new THREE.Vector3(1.15, -1.35, 0.4);
const DB_R = 0.22;
const DB_H = 0.3;
const LINE_STEPS = 24;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const textY = (i: number) => 1.1 - (i * 2.2) / (TEXT_LINES - 1);

/** Deterministic pseudo-random so the page looks the same on every mount. */
function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
}

function ring(radius: number, segments: number, y = 0): THREE.BufferGeometry {
  const pts: number[] = [];
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    pts.push(Math.cos(a) * radius, y, Math.sin(a) * radius);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  return g;
}

function flatRing(radius: number, segments: number): THREE.BufferGeometry {
  const pts: number[] = [];
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    pts.push(Math.cos(a) * radius, Math.sin(a) * radius, 0);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  return g;
}

type Box = {
  group: THREE.Group;
  outline: THREE.LineBasicMaterial;
  fill: THREE.MeshBasicMaterial;
  dot: THREE.Mesh;
  dotMat: THREE.MeshBasicMaterial;
  ringObj: THREE.LineLoop;
  ringMat: THREE.LineBasicMaterial;
  onPage: THREE.Vector3;
};

function build() {
  const root = new THREE.Group();
  const disposables: { dispose(): void }[] = [];
  const keep = <T extends { dispose(): void }>(x: T): T => {
    disposables.push(x);
    return x;
  };

  // --- Page -----------------------------------------------------------------
  const page = new THREE.Group();
  root.add(page);

  const pageGeo = keep(new THREE.PlaneGeometry(PAGE_W, PAGE_H));
  const pageMat = keep(new THREE.MeshBasicMaterial({ color: "#151924", side: THREE.DoubleSide }));
  page.add(new THREE.Mesh(pageGeo, pageMat));

  const edgeGeo = keep(new THREE.EdgesGeometry(pageGeo));
  const edgeMat = keep(new THREE.LineBasicMaterial({ color: SCENE_COLORS.line }));
  page.add(new THREE.LineSegments(edgeGeo, edgeMat));

  const rnd = seeded(1807);
  const text: number[] = [];
  for (let i = 0; i < TEXT_LINES; i++) {
    const y = textY(i);
    const w = BOX_LINES.includes(i) ? 1.3 : 0.5 + rnd() * 1.1;
    text.push(TEXT_LEFT, y, 0.002, TEXT_LEFT + w, y, 0.002);
  }
  const textGeo = keep(new THREE.BufferGeometry());
  textGeo.setAttribute("position", new THREE.Float32BufferAttribute(text, 3));
  const textMat = keep(
    new THREE.LineBasicMaterial({ color: SCENE_COLORS.ink3, transparent: true, opacity: 0.35, depthWrite: false }),
  );
  page.add(new THREE.LineSegments(textGeo, textMat));

  // --- OCR boxes (children of the page so they inherit its tilt) ------------
  const boxOutlineGeo = keep(
    new THREE.BufferGeometry().setAttribute(
      "position",
      new THREE.Float32BufferAttribute(
        [-BOX_W / 2, -BOX_H / 2, 0, BOX_W / 2, -BOX_H / 2, 0, BOX_W / 2, BOX_H / 2, 0, -BOX_W / 2, BOX_H / 2, 0],
        3,
      ),
    ),
  );
  const boxFillGeo = keep(new THREE.PlaneGeometry(BOX_W, BOX_H));
  const dotGeo = keep(new THREE.CircleGeometry(0.035, 20));
  const ringGeo = keep(flatRing(0.06, 28));

  const boxes: Box[] = BOX_LINES.map((lineIdx) => {
    const group = new THREE.Group();
    const outline = keep(
      new THREE.LineBasicMaterial({ color: SCENE_COLORS.signal, transparent: true, opacity: 0, depthWrite: false }),
    );
    const fill = keep(
      new THREE.MeshBasicMaterial({
        color: SCENE_COLORS.signal,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    const dotMat = keep(
      new THREE.MeshBasicMaterial({ color: SCENE_COLORS.signal, transparent: true, opacity: 0, depthWrite: false }),
    );
    const ringMat = keep(
      new THREE.LineBasicMaterial({ color: SCENE_COLORS.verdict, transparent: true, opacity: 0, depthWrite: false }),
    );
    const fillMesh = new THREE.Mesh(boxFillGeo, fill);
    fillMesh.position.z = -0.002;
    const dot = new THREE.Mesh(dotGeo, dotMat);
    dot.position.x = MARK_X;
    dot.scale.setScalar(0.001);
    const ringObj = new THREE.LineLoop(ringGeo, ringMat);
    ringObj.position.x = MARK_X;
    ringObj.scale.setScalar(0.001);
    group.add(fillMesh, new THREE.LineLoop(boxOutlineGeo, outline), dot, ringObj);
    group.renderOrder = 2;
    const onPage = new THREE.Vector3(TEXT_LEFT + BOX_W / 2 - 0.03, textY(lineIdx), 0.004);
    group.position.copy(onPage);
    page.add(group);
    return { group, outline, fill, dot, dotMat, ringObj, ringMat, onPage };
  });

  // --- Database -------------------------------------------------------------
  const db = new THREE.Group();
  db.position.copy(DB_POS);
  db.scale.setScalar(0.001);
  root.add(db);
  const dbGeo = keep(new THREE.CylinderGeometry(DB_R, DB_R, DB_H, 32, 1));
  const dbMat = keep(new THREE.MeshBasicMaterial({ color: "#1b2030" }));
  db.add(new THREE.Mesh(dbGeo, dbMat));
  const dbRingMat = keep(new THREE.LineBasicMaterial({ color: SCENE_COLORS.signal, transparent: true, opacity: 0.8 }));
  for (const y of [DB_H / 2, 0, -DB_H / 2]) {
    db.add(new THREE.LineLoop(keep(ring(DB_R, 40, y)), dbRingMat));
  }

  // --- Dashed cross-check lines (world space, rebuilt each frame) ----------
  const links = boxes.map(() => {
    const geo = keep(new THREE.BufferGeometry());
    geo.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array((LINE_STEPS + 1) * 3), 3));
    geo.setDrawRange(0, 0);
    const mat = keep(
      new THREE.LineDashedMaterial({
        color: SCENE_COLORS.signal,
        dashSize: 0.07,
        gapSize: 0.045,
        transparent: true,
        opacity: 0.75,
        depthWrite: false,
      }),
    );
    const line = new THREE.Line(geo, mat);
    line.frustumCulled = false;
    root.add(line);
    return { line, geo };
  });

  return { root, page, boxes, db, links, dispose: () => disposables.forEach((d) => d.dispose()) };
}

export default function DocumentUnfoldScene({ progress, idle, reduced }: SceneProps) {
  const built = useMemo(() => build(), []);
  const drawn = useRef(false);
  const tmp = useMemo(() => ({ a: new THREE.Vector3(), b: new THREE.Vector3(), c: new THREE.Color() }), []);
  const signal = useMemo(() => new THREE.Color(SCENE_COLORS.signal), []);
  const verdict = useMemo(() => new THREE.Color(SCENE_COLORS.verdict), []);

  useEffect(() => () => built.dispose(), [built]);

  useFrame(({ clock }) => {
    if (reduced && drawn.current) return;
    drawn.current = true;

    const p = idle || reduced ? 1 : progress.current;
    const t = clock.elapsedTime;
    const { page, boxes, db, links } = built;

    // 0.00–0.25 Intake: the page rises and tilts up to face the camera.
    const rise = window01(p, 0, 0.25);
    page.rotation.x = lerp(-1.2, -0.15, rise);
    page.position.set(lerp(-0.3, -0.75, rise), lerp(-0.9, 0, rise), 0);
    if (!reduced) page.position.y += Math.sin(t * Math.PI * 2 * 0.3) * 0.03;

    // 0.25–0.50 Extraction: boxes appear, lift along +z, glide into a column.
    boxes.forEach((box, i) => {
      const stagger = i * 0.02;
      const appear = window01(p, 0.25 + stagger, 0.32 + stagger);
      const lift = window01(p, 0.34 + stagger, 0.44 + stagger);
      const glide = window01(p, 0.38 + stagger, 0.5 + stagger);
      box.outline.opacity = appear;
      box.group.position.set(
        lerp(box.onPage.x, COLUMN[i].x, glide),
        lerp(box.onPage.y, COLUMN[i].y, glide),
        lerp(box.onPage.z, COLUMN[i].z, lift),
      );
    });

    // 0.50–0.75 Cross-check: the database appears, dashed lines draw to boxes.
    const dbIn = window01(p, 0.5, 0.58);
    db.scale.setScalar(Math.max(0.001, dbIn));
    db.rotation.y = reduced ? 0 : t * 0.05;
    page.updateMatrixWorld(true);
    links.forEach(({ line, geo }, i) => {
      const draw = window01(p, 0.56 + i * 0.04, 0.72 + i * 0.04);
      if (draw <= 0) {
        geo.setDrawRange(0, 0);
        return;
      }
      tmp.a.set(DB_POS.x, DB_POS.y + DB_H / 2, DB_POS.z);
      tmp.b.set(MARK_X, 0, 0);
      boxes[i].group.localToWorld(tmp.b);
      const pos = geo.attributes.position as THREE.BufferAttribute;
      for (let k = 0; k <= LINE_STEPS; k++) {
        const u = k / LINE_STEPS;
        pos.setXYZ(k, lerp(tmp.a.x, tmp.b.x, u), lerp(tmp.a.y, tmp.b.y, u), lerp(tmp.a.z, tmp.b.z, u));
      }
      pos.needsUpdate = true;
      line.computeLineDistances();
      geo.setDrawRange(0, Math.max(2, Math.round(draw * LINE_STEPS) + 1));
    });

    // 0.75–1.00 Scoring: two fields check out (cyan fill + dot); the middle one
    // is the mismatch — verdict amber outline with a hollow circle.
    boxes.forEach((box, i) => {
      const score = window01(p, 0.78 + i * 0.04, 0.9 + i * 0.04);
      if (i === 1) {
        tmp.c.copy(signal).lerp(verdict, score);
        box.outline.color.copy(tmp.c);
        box.ringMat.opacity = score;
        box.ringObj.scale.setScalar(Math.max(0.001, score));
        box.fill.opacity = 0;
      } else {
        box.fill.opacity = 0.18 * score;
        box.dotMat.opacity = score;
        box.dot.scale.setScalar(Math.max(0.001, score));
      }
    });
  });

  return <primitive object={built.root} />;
}
