import {
  ArrowUpRight,
  Award,
  BookOpen,
  CalendarClock,
  Flag,
  GraduationCap,
  Medal,
  Target,
  Trophy,
  Zap,
} from "lucide-react";
import type { Achievement, AchievementCategory, Content } from "@/lib/schema";
import { formatDate } from "@/lib/utils";
import { Countdown } from "../countdown";
import { HorizontalReel } from "../horizontal-reel";
import { Reveal } from "../reveal";
import { SectionHeading } from "../section-heading";
import { SpotlightCard } from "../spotlight-card";

const CATEGORY_ICON: Record<AchievementCategory, typeof Trophy> = {
  hackathon: Zap,
  competition: Trophy,
  certification: Award,
  award: Medal,
  publication: BookOpen,
  scholarship: GraduationCap,
  milestone: Flag,
  other: Target,
};

function AchievedCard({ a, n, wide = false }: { a: Achievement; n: number; wide?: boolean }) {
  const Icon = CATEGORY_ICON[a.category];
  return (
    <SpotlightCard className={wide ? "h-[400px] w-[min(380px,80vw)] shrink-0 p-7" : "h-full p-6"}>
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between">
          <span className="grid size-11 place-items-center rounded-xl bg-accent/15 text-accent">
            <Icon className="size-5" />
          </span>
          <span className="font-mono text-xs text-muted">{formatDate(a.date)}</span>
        </div>
        {wide && (
          <p className="mt-6 font-display text-7xl font-bold text-outline select-none">{String(n).padStart(2, "0")}</p>
        )}
        <p className="mt-auto font-mono text-[11px] uppercase tracking-widest text-accent">{a.category}</p>
        <p className="mt-2 font-display text-xl leading-snug font-semibold">{a.title}</p>
        {a.description && <p className="mt-2 line-clamp-3 text-sm text-pretty text-muted">{a.description}</p>}
        {a.link && (
          <a
            href={a.link}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-1 text-sm text-accent hover:underline"
          >
            View <ArrowUpRight className="size-3.5" />
          </a>
        )}
      </div>
    </SpotlightCard>
  );
}

export function Achievements({ content, index }: { content: Content; index: string }) {
  const upcoming = content.achievements
    .filter((a) => a.status === "upcoming")
    .sort((a, b) => a.date.localeCompare(b.date));
  const achieved = content.achievements
    .filter((a) => a.status === "achieved")
    .sort((a, b) => b.date.localeCompare(a.date));
  const useReel = achieved.length >= 4;

  const unlockedLabel = (
    <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-accent">
      <Trophy className="size-4" /> Unlocked · {achieved.length}
    </p>
  );

  return (
    <section id="achievements" className="relative py-32">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading
          index={index}
          label="achievements"
          title="Achievements unlocked"
          description="Milestones I've hit, and the ones I'm working towards next."
        />

        {upcoming.length > 0 && (
          <div className="mb-10">
            <p className="mb-5 flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-accent-2">
              <CalendarClock className="size-4" /> Up next
            </p>
            <div className="grid gap-4 md:grid-cols-2">
              {upcoming.map((a, i) => {
                const Icon = CATEGORY_ICON[a.category];
                return (
                  <Reveal key={a.id} delay={i * 0.08} y={40} scale={0.97}>
                    <div className="border-gradient h-full rounded-3xl bg-white/2 p-6">
                      <div className="flex items-start gap-4">
                        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent-2/15 text-accent-2">
                          <Icon className="size-5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="font-mono text-xs uppercase tracking-wider text-muted">
                            {a.category} · {formatDate(a.date) || "Date TBA"}
                          </p>
                          <p className="mt-1 font-display text-lg leading-snug font-semibold">{a.title}</p>
                          {a.description && <p className="mt-2 text-sm text-pretty text-muted">{a.description}</p>}
                        </div>
                      </div>
                      {a.date && (
                        <div className="mt-5">
                          <Countdown date={a.date} />
                        </div>
                      )}
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {achieved.length > 0 && (
        <>
          {/* Desktop: pinned horizontal reel */}
          {useReel && (
            <div className="hidden md:block">
              <HorizontalReel header={unlockedLabel}>
                {achieved.map((a, i) => (
                  <AchievedCard key={a.id} a={a} n={i + 1} wide />
                ))}
              </HorizontalReel>
            </div>
          )}
          {/* Mobile (or only a few achievements): simple grid */}
          <div className={useReel ? "mx-auto max-w-6xl px-6 pt-10 md:hidden" : "mx-auto max-w-6xl px-6 pt-10"}>
            <div className="mb-5">{unlockedLabel}</div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {achieved.map((a, i) => (
                <Reveal key={a.id} delay={(i % 3) * 0.06}>
                  <AchievedCard a={a} n={i + 1} />
                </Reveal>
              ))}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
