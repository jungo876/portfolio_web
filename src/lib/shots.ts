import type { Project } from "./schema";

/** Real screenshots of the live demos, in public/shots. `wide` are desktop, `phone` is a mobile capture. */
const SHOTS: Record<string, { wide: string[]; phone?: boolean }> = {
  "hft-engine": { wide: ["hft-engine-1", "hft-engine-2", "hft-engine-3"], phone: true },
  "sahayak-ai": { wide: ["sahayak-ai-1", "sahayak-ai-2"] },
  "bugfix-agent": { wide: ["bugfix-agent-1", "bugfix-agent-2", "bugfix-agent-3"], phone: true },
  "nck-agro": { wide: ["nck-agro-1", "nck-agro-3"], phone: true },
  ragscope: { wide: ["ragscope-1"], phone: true },
  insightmesh: { wide: ["insightmesh-1"], phone: true },
};

/** Falls back to the image uploaded in the admin panel for projects without captures. */
export function projectShots(p: Project) {
  const s = SHOTS[p.slug];
  return {
    wide: s ? s.wide.map((n) => `/shots/${n}.webp`) : p.image ? [p.image] : [],
    phone: s?.phone ? `/shots/${p.slug}-m.webp` : "",
  };
}

/** "Sahayak AI: AI Business Automation SaaS" → name + what it is. */
export function splitTitle(title: string) {
  const i = title.indexOf(":");
  return i > 0 ? { name: title.slice(0, i).trim(), kind: title.slice(i + 1).trim() } : { name: title, kind: "" };
}
