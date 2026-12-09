import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { site } from "@/lib/site";

// Link preview shown when the site is shared on WhatsApp, LinkedIn, X, etc.
export const alt = `${site.name} — ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const logo = await readFile(join(process.cwd(), "public", "brand", "logo.png"));
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#F5C62C",
          padding: "64px 72px",
          color: "#0b0b0b",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoSrc} width={112} height={105} alt="" />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 40, fontWeight: 800, letterSpacing: -1 }}>DHAN SHREE CHEM</span>
            <span style={{ fontSize: 22, letterSpacing: 4, color: "#D90404" }}>DEALERS IN CHEMICALS · SINCE 2013</span>
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 200, fontWeight: 900, lineHeight: 0.9, letterSpacing: -6, color: "#D90404" }}>
          PURITY
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28 }}>
          <span>Glycols · Confectionery inputs · Industrial chemicals</span>
          <span>Dahisar (E), Mumbai</span>
        </div>
      </div>
    ),
    size,
  );
}
