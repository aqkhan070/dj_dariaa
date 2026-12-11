import { ImageResponse } from "next/og";
import { join } from "node:path";
import { readFile } from "node:fs/promises";

export const alt = "DJ Darya — international DJ based in Dubai";
export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";

const photo = `data:image/jpeg;base64,${await readFile(join(process.cwd(), "public/media/daria-djanemag.jpg"), "base64")}`;

export default async function Image() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#080808", color: "#F5F5F5" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px", width: "570px" }}>
          <div style={{ display: "flex", fontSize: 22, letterSpacing: 8, color: "#B51226" }}>DUBAI · UAE</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 30, letterSpacing: 10, color: "#999999" }}>DJ</div>
            <div style={{ display: "flex", fontSize: 168, fontWeight: 800, lineHeight: 0.9, letterSpacing: -4 }}>
              D<span style={{ color: "#B51226" }}>A</span>RYA
            </div>
            <div style={{ marginTop: 24, fontSize: 28, color: "#BDBDBD" }}>Afro House · Techno · Open Format</div>
          </div>
          <div style={{ display: "flex", fontSize: 22, letterSpacing: 4, color: "#999999" }}>@dj.daria.dxb</div>
        </div>
        <div style={{ display: "flex", position: "relative", width: "630px", height: "630px" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo} width={630} height={630} alt="" style={{ objectFit: "cover" }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, #080808 0%, rgba(8,8,8,0) 35%)" }} />
        </div>
      </div>
    ),
    size,
  );
}
