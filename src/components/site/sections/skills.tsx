import type { Content } from "@/lib/schema";
import { Reveal } from "../reveal";
import { SectionHeading } from "../section-heading";
import { SpotlightCard } from "../spotlight-card";

export function Skills({ content, index }: { content: Content; index: string }) {
  const groups = content.skills.filter((g) => g.skills.length > 0);
  const all = Array.from(new Set(groups.flatMap((g) => g.skills)));
  const rowA = all.filter((_, i) => i % 2 === 0);
  const rowB = all.filter((_, i) => i % 2 === 1);

  return (
    <section id="skills" className="relative py-28">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading
          index={index}
          label="skills"
          title="My tech stack"
          description="The languages, frameworks and tools I reach for to bring ideas to life."
        />
      </div>

      {/* Infinite marquee */}
      {all.length > 4 && (
        <div className="mask-fade-x mb-14 space-y-3 overflow-hidden" aria-hidden>
          {[rowA, rowB].map((row, r) => (
            <div
              key={r}
              className="flex w-max animate-marquee gap-3 hover:[animation-play-state:paused]"
              style={{ animationDirection: r ? "reverse" : "normal", ["--marquee-duration" as string]: `${Math.max(20, row.length * 4)}s` }}
            >
              {[...row, ...row].map((s, i) => (
                <span
                  key={`${s}-${i}`}
                  className="glass rounded-full px-5 py-2 font-mono text-sm whitespace-nowrap text-fg/80"
                >
                  <span className="mr-2 text-accent">◆</span>
                  {s}
                </span>
              ))}
            </div>
          ))}
        </div>
      )}

      <div className="mx-auto grid max-w-6xl gap-4 px-6 sm:grid-cols-2 lg:grid-cols-3">
        {groups.map((g, i) => (
          <Reveal key={g.id} delay={i * 0.06}>
            <SpotlightCard className="h-full p-6">
              <p className="font-mono text-xs uppercase tracking-widest text-accent">
                {String(i + 1).padStart(2, "0")} <span className="text-muted">/</span> {g.name}
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {g.skills.map((s) => (
                  <span
                    key={s}
                    className="rounded-lg border border-line bg-white/3 px-3 py-1.5 text-sm text-fg/85 transition hover:border-accent/40 hover:text-fg"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </SpotlightCard>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
