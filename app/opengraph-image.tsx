import { ImageResponse } from "next/og";

export const alt = "SK GrowthTech Solutions – career-focused internship programs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#111",
          padding: 72,
          color: "#fff",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 84,
              height: 84,
              borderRadius: 20,
              background: "#7ed03b",
              color: "#111",
              fontSize: 46,
              fontWeight: 800,
            }}
          >
            SK
          </div>
          <div style={{ display: "flex", marginLeft: 24, fontSize: 40, fontWeight: 700 }}>GrowthTech Solutions</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 72, fontWeight: 800, lineHeight: 1.1 }}>
            Build your future with guided internships
          </div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 32, color: "#7ed03b" }}>
            Digital Marketing · Web Development · Power BI
          </div>
        </div>

        <div style={{ display: "flex", fontSize: 26, color: "#bbbbbb" }}>
          7-day programs · Mentor reviews · Completion certificate
        </div>
      </div>
    ),
    { ...size }
  );
}