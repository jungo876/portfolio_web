import { ArrowUpRight, Briefcase, GraduationCap } from "lucide-react";
import type { Content } from "@/lib/schema";
import { formatRange } from "@/lib/utils";
import { DrawnTimeline } from "../motion";
import { Reveal } from "../reveal";
import { SectionHeading } from "../section-heading";

type Entry = {
  id: string;
  title: string;
  org: string;
  meta: string;
  range: string;
  current: boolean;
  description: string;
  link?: string;
  logo?: string;
};

function Timeline({ title, icon, entries }: { title: string; icon: React.ReactNode; entries: Entry[] }) {
  return (
    <div>
      <div className="mb-8 flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-accent/15 text-accent">{icon}</span>
        <h3 className="font-display text-2xl font-semibold">{title}</h3>
      </div>
      <DrawnTimeline>
        {entries.map((e, i) => (
          <Reveal key={e.id} delay={i * 0.06} x={-40} y={0}>
            <div role="listitem" className="relative">
              <span
                aria-hidden
                className={
                  "absolute -left-[37px] top-6 size-2.5 rounded-full ring-4 ring-bg transition-colors " +
                  (e.current ? "bg-accent shadow-[0_0_14px_rgb(var(--accent))]" : "bg-white/30")
                }
              />
              <div className="glass rounded-2xl p-5 transition-colors hover:border-white/15">
                <div className="flex items-start gap-4">
                  {e.logo && (
                    <img src={e.logo} alt="" className="size-11 shrink-0 rounded-xl bg-white object-contain p-1" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-xs text-muted">{e.range}</p>
                    <p className="mt-1 font-display text-lg font-semibold leading-snug">{e.title}</p>
                    <p className="text-sm text-fg/75">
                      {e.org}
                      {e.meta && <span className="text-muted"> · {e.meta}</span>}
                    </p>
                  </div>
                  {e.link && (
                    <a
                      href={e.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Open link"
                      className="text-muted transition hover:text-fg"
                    >
                      <ArrowUpRight className="size-4" />
                    </a>
                  )}
                </div>
                {e.description && <p className="mt-3 text-sm leading-relaxed text-pretty text-muted">{e.description}</p>}
              </div>
            </div>
          </Reveal>
        ))}
      </DrawnTimeline>
    </div>
  );
}

export function Journey({ content, index }: { content: Content; index: string }) {
  const education: Entry[] = content.education.map((e) => ({
    id: e.id,
    title: [e.degree, e.field].filter(Boolean).join(" · "),
    org: e.institution,
    meta: [e.grade, e.location].filter(Boolean).join(" · "),
    range: formatRange(e.start, e.end, e.current),
    current: e.current,
    description: e.description,
    logo: e.logo,
  }));
  const experience: Entry[] = content.experience.map((x) => ({
    id: x.id,
    title: x.role,
    org: x.company,
    meta: [x.type, x.location].filter(Boolean).join(" · "),
    range: formatRange(x.start, x.end, x.current),
    current: x.current,
    description: x.description,
    link: x.link,
  }));

  return (
    <section id="journey" className="relative mx-auto max-w-6xl px-6 py-28">
      <SectionHeading index={index} label="journey" title={experience.length === 0 ? "Education" : education.length === 0 ? "Experience" : "Education & experience"} />
      <div className={experience.length && education.length ? "grid gap-14 lg:grid-cols-2" : "max-w-2xl"}>
        {education.length > 0 && (
          <Timeline title="Education" icon={<GraduationCap className="size-5" />} entries={education} />
        )}
        {experience.length > 0 && (
          <Timeline title="Experience" icon={<Briefcase className="size-5" />} entries={experience} />
        )}
      </div>
    </section>
  );
}
