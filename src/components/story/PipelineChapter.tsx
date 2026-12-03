import ScrollScene, { type Beat } from "@/components/three/ScrollScene";
import { PipelineRailStill } from "@/components/three/scenes/stills";
import { getProject } from "@/content/projects";

/**
 * How the flagship is built, as one pinned scroll scene: a request travels a
 * curved rail through the seven stages of the face-verification pipeline. The
 * first six beats are the case study's own pipeline steps (label and detail
 * verbatim); the seventh, "Response", is the single-endpoint outcome the case
 * study already states. Nothing here is written fresh — the chapter only
 * illustrates what the content file says.
 */
export default function PipelineChapter() {
  const project = getProject("face-verification");
  if (!project) return null;

  // The single-call outcome ("Detection through decision") carries the sentence
  // describing the one endpoint; fall back to the architecture caption, which
  // says the same thing from the deployment side.
  const responseLine =
    project.outcomes.find((o) => o.label === "Detection through decision")?.note ??
    project.architecture.caption;

  const steps: { title: string; line: string }[] = [
    ...project.approach.pipeline.map((s) => ({ title: s.label, line: s.detail })),
    { title: "Response", line: responseLine },
  ];
  const beats: Beat[] = steps.map((s, k) => ({ at: (k / steps.length) * 0.9, ...s }));

  return (
    <ScrollScene
      id="architecture"
      chapter="How it's built"
      index="07"
      label="How it's built"
      title="Inside the verification pipeline"
      beats={beats}
      sceneKey="rail"
      fallback={<PipelineRailStill />}
      sceneLabel="A traveller moves along a curved rail through seven stations, lighting each stage of the verification pipeline in turn"
      link={{ href: "/work/face-verification", label: "Case study" }}
      verdict="One endpoint, one decision, one confidence score"
      screens={2}
    />
  );
}
