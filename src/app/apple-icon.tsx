import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", alignItems: "center", justifyContent: "center", background: "#080808" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 150, height: 150, borderRadius: 150, background: "#B51226", color: "#F5F5F5", fontSize: 104, fontWeight: 800 }}>
          D
        </div>
      </div>
    ),
    size,
  );
}
