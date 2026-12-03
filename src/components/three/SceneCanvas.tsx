"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode, type RefObject } from "react";
import { cn } from "@/lib/cn";
import { SCENES, type SceneKey } from "./scenes";

// The renderer itself is lazy too: the server and the first paint only ever
// see the still, which is the same picture the scene ends on.
const Canvas = dynamic(() => import("@react-three/fiber").then((m) => ({ default: m.Canvas })), {
  ssr: false,
});

const noop = () => () => {};
let webgl: boolean | null = null;
const hasWebGL = () => {
  if (webgl === null) webgl = !!document.createElement("canvas").getContext("webgl2");
  return webgl;
};

/**
 * One WebGL canvas per scene, created only when the scene is near the
 * viewport and paused while it is off screen or the tab is hidden. Pixel
 * ratio is capped at 1.5 — every scene is points, lines and flat materials, so
 * nothing above that is visible. Without WebGL the still renders instead.
 */
export default function SceneCanvas({
  sceneKey,
  progress,
  idle,
  reduced,
  fallback,
  className,
  label,
}: {
  sceneKey: SceneKey;
  progress: RefObject<number>;
  idle: boolean;
  reduced: boolean;
  fallback: ReactNode;
  className?: string;
  label: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [painted, setPainted] = useState(false);
  // Server snapshot says "supported" so the markup matches; the real probe
  // runs on the client before the canvas is ever created.
  const supported = useSyncExternalStore(noop, hasWebGL, () => true);
  const Scene = SCENES[sceneKey];

  useEffect(() => {
    const el = ref.current;
    if (!el || !supported) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
        if (entry.isIntersecting) setNear(true);
      },
      { rootMargin: "25% 0px" },
    );
    io.observe(el);
    const onVis = () => setVisible(!document.hidden && el.getBoundingClientRect().bottom > 0);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [supported]);

  const live = supported && near;

  return (
    <div ref={ref} role="img" aria-label={label} className={cn("relative", className)}>
      {/* The still stays underneath until the first WebGL frame has drawn, so
          there is never an empty panel while the scene chunk loads. */}
      <div
        aria-hidden="true"
        className={cn("absolute inset-0 transition-opacity duration-500 ease-[var(--ease)]", painted && "opacity-0")}
      >
        {fallback}
      </div>
      {live && (
        <Canvas
          // Flat colours: the scenes use exact palette values, and R3F's default
          // ACES tone mapping warmed near-white points toward amber.
          flat
          dpr={[1, 1.5]}
          frameloop={visible && !reduced ? "always" : "demand"}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          camera={{ position: [0, 0, 6], fov: 38, near: 0.1, far: 60 }}
          onCreated={({ gl }) => {
            gl.setClearColor(0x000000, 0);
            // Swap the still for the live scene only once a frame exists.
            requestAnimationFrame(() => requestAnimationFrame(() => setPainted(true)));
          }}
          className="absolute inset-0"
          style={{ position: "absolute", inset: 0 }}
        >
          <Scene progress={progress} idle={idle} reduced={reduced} />
        </Canvas>
      )}
    </div>
  );
}
