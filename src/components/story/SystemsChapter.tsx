import ScrollScene, { type Beat } from "@/components/three/ScrollScene";
import { MatteStill, FaceCloudStill, DocumentUnfoldStill, EmbeddingSpaceStill } from "@/components/three/scenes/stills";
import { getProject } from "@/content/projects";

/**
 * What the systems do, as four scroll-scrubbed 3D scenes. Every beat is a
 * stage from a case study's own pipeline — label and explanation verbatim —
 * so the scenes illustrate the resume rather than adding to it.
 */
function beatsFrom(slug: string, picks: number[]): Beat[] {
  const steps = getProject(slug)?.approach.pipeline ?? [];
  const chosen = picks.map((i) => steps[i]).filter(Boolean);
  return chosen.map((s, k) => ({
    at: k === 0 ? 0 : (k / chosen.length) * 0.9,
    title: s.label,
    line: s.detail,
  }));
}

export default function SystemsChapter() {
  return (
    <>
      <ScrollScene
        id="matte"
        chapter="VisionMatte"
        index="04"
        label="What the systems do"
        title="One selfie becomes a soft matte, hair edges intact"
        beats={beatsFrom("visionmatte", [0, 2, 3, 5])}
        sceneKey="matte"
        fallback={<MatteStill />}
        sceneLabel="A person and a cluttered background start as one grey field of points; the person separates and the background recedes, a soft band of hair-edge points lights up, and the background falls out of focus behind a clean cut-out"
        link={{ href: "/work/visionmatte", label: "VisionMatte case study" }}
        verdict="Soft matte returned in about 120 ms on CPU"
      />
      <ScrollScene
        id="face"
        chapter="Face verification"
        index="05"
        label="What the systems do"
        title="One selfie becomes a decision a bank can act on"
        beats={beatsFrom("face-verification", [0, 1, 2, 4])}
        sceneKey="face"
        fallback={<FaceCloudStill />}
        sceneLabel="Scattered points assemble into a face mesh, a scan line passes over it, and five landmarks lock into place"
        link={{ href: "/work/face-verification", label: "Face verification case study" }}
        verdict="Match decision returned with a confidence score"
      />
      <ScrollScene
        id="document"
        chapter="Document verification"
        index="06"
        label="What the systems do"
        title="A scanned land record becomes data a bank can lend against"
        beats={beatsFrom("document-intelligence", [0, 2, 3, 4])}
        sceneKey="document"
        fallback={<DocumentUnfoldStill />}
        sceneLabel="A scanned page rises, OCR boxes lift off it and snap into a structured record, and one field is flagged against the source"
        link={{ href: "/work/document-intelligence", label: "Document verification case study" }}
        verdict="Every field scored, mismatches flagged"
      />
      <ScrollScene
        id="embedding"
        chapter="Matching"
        index="07"
        label="What the systems do"
        title="Where the operating point sits is a risk decision"
        beats={beatsFrom("face-verification", [3, 4, 5])}
        sceneKey="embedding"
        fallback={<EmbeddingSpaceStill />}
        sceneLabel="A rotating cloud of embedding points; two highlighted points draw together until they fall inside the match threshold"
        link={{ href: "/research#note-01", label: "Judging a model you did not train" }}
        verdict="Threshold calibrated between false accepts and false rejects"
        screens={1.6}
      />
    </>
  );
}
