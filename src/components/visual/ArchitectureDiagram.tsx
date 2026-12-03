import type { ArchLayer } from "@/content/types";

/**
 * Conceptual architecture, drawn as stacked layers rather than copied from any
 * internal document. Each layer names a responsibility; the chips name the
 * capabilities inside it. Deliberately whiteboard-level.
 */
export default function ArchitectureDiagram({
  layers,
  caption,
}: {
  layers: ArchLayer[];
  caption: string;
}) {
  return (
    <figure className="mt-10">
      <div className="rounded-card border border-line bg-surface p-6">
        {layers.map((layer, i) => {
          const last = i === layers.length - 1;
          return (
            <div key={layer.name}>
              <div className="grid gap-3 rounded-control border border-line bg-surface-2 p-4 sm:grid-cols-[11rem_1fr] sm:items-center sm:gap-6">
                <span className="mono-label text-ink-2">{layer.name}</span>

                <div className="flex flex-wrap gap-2">
                  {layer.nodes.map((node) => (
                    <span
                      key={node}
                      className="rounded-md border border-line-2 bg-void px-2 py-1 font-mono text-xs leading-4 text-ink-2"
                    >
                      {node}
                    </span>
                  ))}
                </div>
              </div>

              {/* Flow connector between layers */}
              {!last && <div aria-hidden="true" className="mx-auto h-6 w-px bg-line-2" />}
            </div>
          );
        })}
      </div>

      <figcaption className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-3">
        {caption}
      </figcaption>
    </figure>
  );
}
