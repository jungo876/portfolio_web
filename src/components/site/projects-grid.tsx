"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, Star } from "lucide-react";
import { FaGithub } from "react-icons/fa6";
import type { Project } from "@/lib/schema";
import { cn } from "@/lib/utils";
import { ProjectCover } from "./project-cover";

const STATUS: Record<Project["status"], { label: string; cls: string }> = {
  completed: { label: "Shipped", cls: "text-emerald-300 border-emerald-400/25 bg-emerald-400/10" },
  "in-progress": { label: "Building", cls: "text-amber-300 border-amber-400/25 bg-amber-400/10" },
  planned: { label: "Planned", cls: "text-sky-300 border-sky-400/25 bg-sky-400/10" },
};

export function ProjectsGrid({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState("All");

  const tags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of projects) for (const t of p.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([t]) => t);
  }, [projects]);

  const sorted = useMemo(
    () => [...projects].sort((a, b) => Number(b.featured) - Number(a.featured)),
    [projects],
  );
  const visible = filter === "All" ? sorted : sorted.filter((p) => p.tags.includes(filter));

  return (
    <>
      {tags.length > 1 && (
        <div className="mb-8 flex flex-wrap gap-2">
          {["All", ...tags].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFilter(t)}
              className={cn(
                "relative rounded-full px-4 py-1.5 text-sm transition-colors",
                filter === t ? "text-bg" : "border border-line text-muted hover:text-fg",
              )}
            >
              {filter === t && (
                <motion.span
                  layoutId="project-filter"
                  className="absolute inset-0 rounded-full bg-fg"
                  transition={{ type: "spring", stiffness: 400, damping: 32 }}
                />
              )}
              <span className="relative">{t}</span>
            </button>
          ))}
        </div>
      )}

      <motion.div layout className="grid gap-5 md:grid-cols-2">
        <AnimatePresence mode="popLayout">
          {visible.map((p, i) => (
            <motion.article
              key={p.id}
              layout
              initial={{ opacity: 0, y: 30, scale: 0.98 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: "-60px" }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.5, delay: (i % 2) * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className={cn(
                "group glass relative flex flex-col overflow-hidden rounded-3xl transition-colors hover:border-white/15",
                p.featured && i === 0 && filter === "All" && "md:col-span-2",
              )}
            >
              <Link href={`/projects/${p.slug}`} className="absolute inset-0 z-10" aria-label={`Open ${p.title}`} data-cursor="View" />
              <ProjectCover
                title={p.title}
                image={p.image}
                large={p.featured && i === 0 && filter === "All"}
                className={cn("aspect-[16/9]", p.featured && i === 0 && filter === "All" && "md:aspect-[21/8]")}
              />
              <div className="flex flex-1 flex-col p-6">
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <span className={cn("rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider", STATUS[p.status].cls)}>
                    {STATUS[p.status].label}
                  </span>
                  {p.featured && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-accent/30 bg-accent/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-accent">
                      <Star className="size-3" /> Featured
                    </span>
                  )}
                  {p.year && <span className="ml-auto font-mono text-xs text-muted">{p.year}</span>}
                </div>
                <h3 className="flex items-center gap-2 font-display text-2xl font-semibold tracking-tight">
                  {p.title}
                  <ArrowUpRight className="size-5 -translate-x-1 text-accent opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
                </h3>
                <p className="mt-2 text-pretty text-muted">{p.summary}</p>
                <div className="flex-1">
                  {p.highlights[0] && (
                    <p className="mt-3 flex items-start gap-2 text-sm text-fg/80">
                      <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" />
                      {p.highlights[0]}
                    </p>
                  )}
                </div>
                <div className="mt-5 flex items-end justify-between gap-4">
                  <div className="flex flex-wrap gap-1.5">
                    {p.tags.slice(0, 5).map((t) => (
                      <span key={t} className="rounded-md bg-white/5 px-2 py-1 font-mono text-[11px] text-fg/70">
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className="relative z-20 flex shrink-0 gap-1.5">
                    {p.github && (
                      <a
                        href={p.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Source code"
                        className="grid size-9 place-items-center rounded-full border border-line text-muted transition hover:border-white/25 hover:text-fg"
                      >
                        <FaGithub className="size-4" />
                      </a>
                    )}
                    {p.live && (
                      <a
                        href={p.live}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={p.liveLabel || "Live demo"}
                        title={p.liveLabel || "Live demo"}
                        className="grid size-9 place-items-center rounded-full border border-line text-muted transition hover:border-white/25 hover:text-fg"
                      >
                        <ArrowUpRight className="size-4" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </motion.div>
    </>
  );
}
