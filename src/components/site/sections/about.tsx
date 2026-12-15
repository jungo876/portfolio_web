import { GraduationCap, MapPin, Rocket, Trophy } from "lucide-react";
import type { Content } from "@/lib/schema";
import { formatRange, initials } from "@/lib/utils";
import { CountUp, ScrollText } from "../motion";
import { Reveal } from "../reveal";
import { SectionHeading } from "../section-heading";
import { SpotlightCard } from "../spotlight-card";

export function About({ content, index }: { content: Content; index: string }) {
  const { profile, education, projects, achievements, skills } = content;
  const edu = education.find((e) => e.current) ?? education[0];
  const techCount = new Set(skills.flatMap((g) => g.skills.map((s) => s.toLowerCase()))).size;
  const stats = [
    { value: projects.length, label: "Projects built" },
    { value: achievements.filter((a) => a.status === "achieved").length, label: "Achievements" },
    { value: techCount, label: "Technologies" },
  ].filter((s) => s.value > 0);
  const [lead, ...paras] = profile.bio.split(/\n\s*\n/).filter(Boolean);

  return (
    <section id="about" className="relative mx-auto max-w-6xl px-6 py-32">
      <SectionHeading index={index} label="about" title="A little about me" />

      {/* Scroll-lit statement */}
      {lead && (
        <ScrollText
          text={lead}
          className="mb-20 max-w-5xl font-display text-3xl leading-[1.25] font-medium tracking-tight text-balance sm:text-4xl lg:text-5xl"
        />
      )}

      <div className="grid gap-4 md:grid-cols-6">
        <Reveal className="md:col-span-4 md:row-span-2" y={50}>
          <SpotlightCard className="h-full p-8">
            <div className="flex items-center gap-4">
              {profile.avatar ? (
                <img src={profile.avatar} alt={profile.name} className="size-16 rounded-2xl object-cover ring-1 ring-white/10" />
              ) : (
                <div className="grid size-16 place-items-center rounded-2xl bg-linear-to-br from-accent to-accent-2 font-display text-xl font-bold text-black">
                  {initials(profile.name)}
                </div>
              )}
              <div>
                <p className="font-display text-xl font-semibold">{profile.name}</p>
                <p className="text-sm text-muted">{profile.roles.slice(0, 2).join(" · ")}</p>
              </div>
            </div>
            <div className="mt-6 space-y-4 leading-relaxed text-pretty text-fg/80">
              {(paras.length ? paras : [profile.tagline]).map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </SpotlightCard>
        </Reveal>

        {edu && (
          <Reveal delay={0.08} className="md:col-span-2" y={50}>
            <SpotlightCard className="h-full p-6">
              <div className="flex items-center justify-between">
                <span className="grid size-10 place-items-center rounded-xl bg-accent/15 text-accent">
                  <GraduationCap className="size-5" />
                </span>
                {edu.current && (
                  <span className="rounded-full border border-accent/30 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-accent">
                    Current
                  </span>
                )}
              </div>
              <p className="mt-5 font-display text-lg leading-snug font-semibold">{edu.institution}</p>
              <p className="mt-1 text-sm text-fg/80">
                {edu.degree}
                {edu.field && ` · ${edu.field}`}
              </p>
              <p className="mt-3 font-mono text-xs text-muted">
                {formatRange(edu.start, edu.end, edu.current)}
                {edu.grade && ` · ${edu.grade}`}
              </p>
            </SpotlightCard>
          </Reveal>
        )}

        <Reveal delay={0.14} className="md:col-span-2" y={50}>
          <SpotlightCard className="h-full p-6">
            <div className="grid h-full auto-cols-fr grid-flow-col gap-2">
              {stats.map((s) => (
                <div key={s.label} className="flex flex-col justify-center">
                  <CountUp value={s.value} className="font-display text-3xl font-bold text-gradient" />
                  <p className="mt-1 text-xs leading-tight text-muted">{s.label}</p>
                </div>
              ))}
            </div>
          </SpotlightCard>
        </Reveal>

        {profile.focus && (
          <Reveal delay={0.1} className="md:col-span-3" y={50}>
            <SpotlightCard className="h-full p-6">
              <div className="flex items-start gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-2/15 text-accent-2">
                  <Rocket className="size-5" />
                </span>
                <div>
                  <p className="font-mono text-xs uppercase tracking-widest text-muted">Currently</p>
                  <p className="mt-1 font-medium">{profile.focus}</p>
                </div>
              </div>
            </SpotlightCard>
          </Reveal>
        )}

        <Reveal delay={0.16} className={profile.focus ? "md:col-span-3" : "md:col-span-6"} y={50}>
          <SpotlightCard className="h-full p-6">
            <div className="flex items-start gap-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-amber-400/15 text-amber-300">
                {profile.location ? <MapPin className="size-5" /> : <Trophy className="size-5" />}
              </span>
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-muted">
                  {profile.location ? "Based in" : "Status"}
                </p>
                <p className="mt-1 font-medium">
                  {profile.location || (profile.available ? "Open to opportunities" : "Heads-down building")}
                </p>
              </div>
            </div>
          </SpotlightCard>
        </Reveal>
      </div>
    </section>
  );
}
