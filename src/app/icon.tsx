import { ImageResponse } from "next/og";

export const size = { width: 512, height: 512 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", alignItems: "center", justifyContent: "center", background: "#080808" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 400, height: 400, borderRadius: 400, background: "#B51226", color: "#F5F5F5", fontSize: 280, fontWeight: 800 }}>
          D
        </div>
      </div>
    ),
    size,
  );
}
