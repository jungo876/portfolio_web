import Link from "next/link";
import type { Content } from "@/lib/schema";
import { projectShots, splitTitle } from "@/lib/shots";
import { ProjectLinks, Shots } from "../project-links";

export function Projects({ content }: { content: Content }) {
  const all = content.projects;
  const featured = all.filter((p) => p.featured).slice(0, 5);
  const lead = featured.length ? featured : all.slice(0, 3);
  const rest = all.filter((p) => !lead.includes(p));

  return (
    <section id="projects">
      <h2 className="wrap heading pt-20 pb-10 sm:pt-28">Projects</h2>
      {lead.map((p, i) => {
        const { name, kind } = splitTitle(p.title);
        const { wide, phone } = projectShots(p);
        return (
          <article key={p.id} className="panel" data-tone={i % 4}>
            <div className="wrap panel-grid">
              <div>
                <h3 className="text-4xl leading-[1.02] font-bold tracking-tight text-balance sm:text-5xl">{name}</h3>
                {kind && <p className="mt-2 text-xl font-medium">{kind}</p>}
                <p className="mt-5 max-w-[46ch] text-lg leading-relaxed">{p.summary}</p>
                {p.tags.length > 0 && <p className="mt-4 max-w-[46ch] text-base opacity-75">{p.tags.slice(0, 6).join(", ")}</p>}
                <div className="mt-7"><ProjectLinks p={p} /></div>
              </div>
              {wide[0] && <Shots wide={wide[0]} phone={phone} title={name} />}
            </div>
          </article>
        );
      })}

      {rest.length > 0 && (
        <div className="relative bg-paper">
        <div className="wrap grid gap-x-10 gap-y-16 pt-24 pb-8 md:grid-cols-2">
          {rest.map((p) => {
            const { name, kind } = splitTitle(p.title);
            const { wide } = projectShots(p);
            return (
              <article key={p.id}>
                {wide[0] && (
                  <Link href={`/projects/${p.slug}`} tabIndex={-1} aria-hidden>
                    <img src={wide[0]} alt="" loading="lazy" className="shot" />
                  </Link>
                )}
                <h3 className="mt-6 text-3xl font-bold tracking-tight">{name}</h3>
                {kind && <p className="mt-1 text-lg font-medium">{kind}</p>}
                <p className="mt-3 mb-5 max-w-[52ch] text-lg leading-relaxed">{p.summary}</p>
                <ProjectLinks p={p} />
              </article>
            );
          })}
        </div>
        </div>
      )}
    </section>
  );
}
