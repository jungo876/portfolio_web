"use client";

import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import Link from "next/link";
import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { FaGithub } from "react-icons/fa6";
import type { Project } from "@/lib/schema";
import { cn, hash } from "@/lib/utils";
import { ProjectCover } from "./project-cover";

const STATUS: Record<Project["status"], string> = {
  completed: "Shipped",
  "in-progress": "Building",
  planned: "Planned",
};

function StackCard({
  project,
  i,
  total,
  progress,
}: {
  project: Project;
  i: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start start"] });
  const imageScale = useTransform(scrollYProgress, [0, 1], [1.15, 1]);
  const targetScale = 1 - (total - 1 - i) * 0.05;
  const scale = useTransform(progress, [i / total, 1], [1, targetScale]);
  const dim = useTransform(progress, [i / total, Math.min(1, (i + 1) / total)], [0, i === total - 1 ? 0 : 0.55]);
  const hue = hash(project.title) % 360;

  return (
    <div ref={ref} className="sticky top-0 flex h-dvh items-center justify-center">
      <motion.article
        style={{ scale, top: `calc(-4vh + ${i * 26}px)` }}
        className="group relative flex h-[78vh] max-h-[680px] w-full origin-top flex-col overflow-hidden rounded-[2rem] border border-white/10 md:flex-row"
      >
        {/* Opaque tinted background so stacked cards don't show through */}
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background: `radial-gradient(120% 120% at 0% 0%, hsl(${hue} 60% 12%), #0a0c13 55%)`,
          }}
        />
        <Link href={`/projects/${project.slug}`} className="absolute inset-0 z-10" aria-label={`Open ${project.title}`} data-cursor="View" />

        {/* The card height is fixed, so the highlights give way when space is short and the buttons stay visible */}
        <div className="relative flex min-h-0 flex-col justify-between gap-5 p-6 sm:p-8 md:w-1/2 lg:w-[44%] lg:p-10">
          <div className="flex min-h-0 flex-col">
            <div className="flex shrink-0 items-center gap-3 font-mono text-xs text-muted">
              <span className="text-accent">
                {String(i + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
              </span>
              <span className="h-px w-8 bg-white/20" />
              <span className="uppercase tracking-widest">{STATUS[project.status]}</span>
              {project.year && <span className="ml-auto">{project.year}</span>}
            </div>
            <h3 className="mt-5 shrink-0 font-display text-[clamp(1.75rem,min(3.4vw,5.2vh),3.25rem)] leading-[0.98] font-bold tracking-tight text-balance">
              {project.title}
            </h3>
            <p className="mt-4 max-w-md shrink-0 text-sm text-pretty text-fg/70 sm:text-base">{project.summary}</p>
            {project.highlights.length > 0 && (
              <ul className="mt-4 hidden min-h-0 flex-col flex-wrap gap-x-8 gap-y-2 overflow-hidden sm:flex">
                {project.highlights.slice(0, 3).map((h) => (
                  <li key={h} className="flex w-full items-start gap-2.5 text-sm text-fg/85">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent shadow-[0_0_8px_rgb(var(--accent))]" />
                    {h}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="shrink-0">
            <div className="flex flex-wrap gap-1.5">
              {project.tags.slice(0, 6).map((t, n) => (
                <span
                  key={t}
                  className={cn(
                    "rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-[11px] text-fg/75",
                    n > 3 && "hidden lg:inline",
                  )}
                >
                  {t}
                </span>
              ))}
            </div>
            <div className="relative z-20 mt-5 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full bg-fg px-5 py-2.5 text-sm font-semibold text-bg">
                Case study <ArrowUpRight className="size-4 transition-transform group-hover:rotate-45" />
              </span>
              {project.github && (
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Source code"
                  className="grid size-10 place-items-center rounded-full border border-white/15 text-fg/70 transition hover:border-white/40 hover:text-fg"
                >
                  <FaGithub className="size-4" />
                </a>
              )}
              {project.live && (
                <a
                  href={project.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={project.liveLabel || "Live demo"}
                  className="rounded-full border border-white/15 px-4 py-2.5 text-sm text-fg/80 transition hover:border-white/40 hover:text-fg"
                >
                  {project.liveLabel || "Live demo"} ↗
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="relative min-h-0 flex-1 overflow-hidden md:m-4 md:ml-0 md:rounded-3xl">
          <motion.div style={{ scale: imageScale }} className="h-full w-full origin-top-left">
            <ProjectCover title={project.title} image={project.image} large className="h-full w-full" />
          </motion.div>
        </div>

        {/* Darken cards as the next one slides over */}
        <motion.div aria-hidden style={{ opacity: dim }} className="pointer-events-none absolute inset-0 z-30 bg-black" />
      </motion.article>
    </div>
  );
}

export function ProjectStack({ projects }: { projects: Project[] }) {
  const container = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: container, offset: ["start start", "end end"] });
  return (
    <div ref={container} className="relative">
      {projects.map((p, i) => (
        <StackCard key={p.id} project={p} i={i} total={projects.length} progress={scrollYProgress} />
      ))}
    </div>
  );
}
