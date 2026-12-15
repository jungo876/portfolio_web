import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { getContent } from "@/lib/content";

export const alt = "Portfolio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

async function background() {
  "use cache";
  const file = await readFile(path.join(process.cwd(), "public", "launch", "og.jpg"));
  return `data:image/jpeg;base64,${file.toString("base64")}`;
}

/** The preview card shown when the link is shared on LinkedIn, WhatsApp, X, etc. */
export default async function OpengraphImage() {
  const { profile } = await getContent();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", color: "#12343b" }}>
        <img src={await background()} alt="" width={1200} height={630} style={{ position: "absolute", inset: 0 }} />
        <div style={{ display: "flex", flexDirection: "column", padding: "110px 72px", width: 960 }}>
          <div style={{ fontSize: 124, fontWeight: 800, letterSpacing: -5, lineHeight: 1 }}>{profile.name}</div>
          <div style={{ marginTop: 28, fontSize: 38, lineHeight: 1.3 }}>{profile.roles.slice(0, 2).join(", ")}</div>
        </div>
      </div>
    ),
    size,
  );
}
