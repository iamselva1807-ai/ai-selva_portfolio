import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";
export const alt = "Selvakumar Manoharan";

/** Home-screen icon for iOS, which ignores SVG favicons. The flat orbit mark. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0a0c12",
        }}
      >
        <svg width="128" height="128" viewBox="0 0 32 32">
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
      </div>
    ),
    size,
  );
}
