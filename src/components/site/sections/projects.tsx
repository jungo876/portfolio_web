import type { Content } from "@/lib/schema";
import { ProjectStack } from "../project-stack";
import { ProjectsGrid } from "../projects-grid";
import { Reveal } from "../reveal";
import { SectionHeading } from "../section-heading";

export function Projects({ content, index }: { content: Content; index: string }) {
  const all = content.projects;
  // Featured projects get the cinematic stacking treatment; the rest go in a filterable grid.
  let stacked = all.filter((p) => p.featured).slice(0, 5);
  if (stacked.length === 0) stacked = all.slice(0, Math.min(3, all.length));
  const stackedIds = new Set(stacked.map((p) => p.id));
  const rest = all.filter((p) => !stackedIds.has(p.id));

  return (
    <section id="projects" className="relative py-32">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading
          index={index}
          label="projects"
          title="Things I've built"
          description="A selection of projects I've designed, developed and shipped. Scroll through the highlights, or open any of them for the full story."
        />
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <ProjectStack projects={stacked} />
      </div>

      {rest.length > 0 && (
        <div className="mx-auto mt-24 max-w-6xl px-6">
          <Reveal>
            <h3 className="mb-8 font-display text-3xl font-semibold tracking-tight">More projects</h3>
          </Reveal>
          <ProjectsGrid projects={rest} />
        </div>
      )}
    </section>
  );
}
