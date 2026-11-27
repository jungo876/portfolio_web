import { ImageResponse } from "next/og";
import { getContent } from "@/lib/content";

export const alt = "Portfolio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const ACCENT_HEX = {
  violet: ["#8b5cf6", "#22d3ee"],
  cyan: ["#22d3ee", "#3b82f6"],
  emerald: ["#10b981", "#a3e635"],
  rose: ["#f43f5e", "#fb923c"],
  amber: ["#f59e0b", "#ef4444"],
} as const;

/** The preview card shown when your link is shared on LinkedIn, WhatsApp, X, etc. */
export default async function OpengraphImage() {
  const { profile, settings, projects, education } = await getContent();
  const [a, b] = ACCENT_HEX[settings.accent];
  const edu = education.find((e) => e.current) ?? education[0];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#05060a",
          backgroundImage: `radial-gradient(circle at 85% 10%, ${a}55, transparent 45%), radial-gradient(circle at 10% 100%, ${b}33, transparent 40%)`,
          color: "#eceef4",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 24, color: "#8b90a3" }}>
          <div style={{ width: 14, height: 14, borderRadius: 99, background: "#34d399" }} />
          {profile.available ? profile.availabilityText || "Available for work" : "Portfolio"}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontSize: 112,
              fontWeight: 800,
              letterSpacing: -4,
              lineHeight: 1,
              backgroundImage: `linear-gradient(90deg, ${a}, ${b}, #ffffff)`,
              backgroundClip: "text",
              color: "transparent",
            }}
          >
            {profile.name}
          </div>
          <div style={{ marginTop: 24, fontSize: 40, color: "#d6d9e3" }}>{profile.roles.slice(0, 2).join(" · ")}</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, color: "#8b90a3" }}>
          <span>{edu ? edu.institution : profile.location}</span>
          <span>{projects.length} projects →</span>
        </div>
      </div>
    ),
    size,
  );
}
