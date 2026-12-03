import { ImageResponse } from "next/og";
import { site } from "@/content/site";
import { identity } from "@/content/identity";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = `${site.name} — ${site.role}`;

/**
 * Social card. Rendered by Satori, which supports only a flexbox subset of
 * CSS: every element with more than one child carries an explicit
 * `display: "flex"` and `flexDirection`, all colours are literal hex, and no
 * external font or image is fetched.
 *
 * Quiet by design — the page's ink ramp, the name, the headline, one cyan
 * readout tick. The mark is the same flat orbit as the header.
 */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 80px",
          backgroundColor: "#0a0c12",
          color: "#eef0f5",
          fontFamily: "sans-serif",
        }}
      >
        {/* Mark + wordmark */}
        <div style={{ display: "flex", flexDirection: "row", alignItems: "center" }}>
          <svg width="48" height="48" viewBox="0 0 32 32">
            <ellipse
              cx="16"
              cy="16"
              rx="14"
              ry="5.5"
              fill="none"
              stroke="#a3a9b8"
              strokeWidth="1.25"
              transform="rotate(-28 16 16)"
            />
            <circle cx="16" cy="16" r="3.5" fill="#eef0f5" />
          </svg>
          <div style={{ marginLeft: 16, fontSize: 28, fontWeight: 500, color: "#eef0f5" }}>
            {site.name}
          </div>
        </div>

        {/* Headline block */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", flexDirection: "row", alignItems: "center" }}>
            <div style={{ width: 20, height: 2, backgroundColor: "#35c8e8" }} />
            <div
              style={{
                marginLeft: 12,
                fontSize: 22,
                color: "#7a8296",
                fontFamily: "monospace",
              }}
            >
              {site.role}
            </div>
          </div>
          <div
            style={{
              marginTop: 24,
              maxWidth: 900,
              fontSize: 76,
              lineHeight: 1.05,
              letterSpacing: "-0.02em",
              fontWeight: 500,
              color: "#eef0f5",
            }}
          >
            {identity.heroHeadline.replace(/\.$/, "")}
          </div>
        </div>

        {/* Footer rule */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid #242837",
            paddingTop: 24,
            fontSize: 20,
            color: "#7a8296",
            fontFamily: "monospace",
          }}
        >
          <div>{site.url.replace("https://", "")}</div>
          <div>{site.location}</div>
        </div>
      </div>
    ),
    { ...size },
  );
}
