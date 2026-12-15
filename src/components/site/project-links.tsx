import Link from "next/link";
import type { Project } from "@/lib/schema";

export function ProjectLinks({ p, more = true }: { p: Project; more?: boolean }) {
  return (
    <p className="flex flex-wrap items-center gap-x-5 gap-y-2">
      {p.live && <a className="btn" href={p.live} target="_blank" rel="noopener noreferrer">{p.liveLabel || "Live demo"}</a>}
      {more && <Link className="link" href={`/projects/${p.slug}`} aria-label={`How ${p.title} works`}>How it works</Link>}
      {p.github && <a className="link" href={p.github} target="_blank" rel="noopener noreferrer">Source code</a>}
    </p>
  );
}

export function Shots({ wide, phone, title }: { wide: string; phone?: string; title: string }) {
  return (
    <div className="shots">
      <img src={wide} alt={`Screenshot of ${title}`} loading="lazy" className="shot" />
      {phone && <img src={phone} alt={`${title} on a phone`} loading="lazy" className="shot shot-phone" />}
    </div>
  );
}
