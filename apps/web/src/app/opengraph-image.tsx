import { ImageResponse } from "next/og";

export const alt = "AlphaCut — Retention-Engineered Video Editing Agency";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#F5F5F7",
          padding: "64px",
          color: "#181818",
          border: "16px solid #451D13",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span
            style={{
              fontSize: 32,
              fontWeight: 800,
              letterSpacing: "-0.03em",
              color: "#451D13",
            }}
          >
            AlphaCut
          </span>
          <span
            style={{
              fontSize: 20,
              fontWeight: 600,
              backgroundColor: "#FBEFE1",
              color: "#451D13",
              padding: "10px 22px",
              borderRadius: 999,
            }}
          >
            Short-Form 9:16 &amp; Long-Form 16:9
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              fontSize: 64,
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
            }}
          >
            Retention-engineered video editing built for speed.
          </div>
          <div
            style={{
              fontSize: 26,
              color: "#57534E",
            }}
          >
            By Aymen &amp; Amir — DM deals, custom proposals, and instant Telegram updates.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 22,
            color: "#868686",
          }}
        >
          <span>alpha-cut.com</span>
          <span>@Alphacut_co</span>
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
