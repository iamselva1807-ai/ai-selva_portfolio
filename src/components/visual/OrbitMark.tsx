/**
 * The site mark: a flat glyph — one tilted orbit around a solid core — in the
 * text colour, next to the wordmark. It does not move and it does not glow.
 */
export default function OrbitMark() {
  return (
    <span className="grid size-8 shrink-0 place-items-center">
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden="true">
        <ellipse
          cx="16"
          cy="16"
          rx="14"
          ry="5.5"
          fill="none"
          stroke="var(--color-ink-2)"
          strokeWidth="1.25"
          transform="rotate(-28 16 16)"
        />
        <circle cx="16" cy="16" r="3.5" fill="var(--color-ink)" />
      </svg>
    </span>
  );
}
