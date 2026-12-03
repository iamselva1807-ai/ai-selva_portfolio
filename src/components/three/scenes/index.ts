"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { SceneProps } from "./types";

/**
 * Scenes by key, each loaded on demand. Three.js and a scene's own code only
 * reach the browser once that section is near the viewport; the page itself
 * ships the static still for every scene.
 */
export const SCENES = {
  matte: dynamic(() => import("./MatteScene"), { ssr: false }),
  face: dynamic(() => import("./FaceCloudScene"), { ssr: false }),
  document: dynamic(() => import("./DocumentUnfoldScene"), { ssr: false }),
  embedding: dynamic(() => import("./EmbeddingSpaceScene"), { ssr: false }),
  rail: dynamic(() => import("./PipelineRailScene"), { ssr: false }),
} satisfies Record<string, ComponentType<SceneProps>>;

export type SceneKey = keyof typeof SCENES;
