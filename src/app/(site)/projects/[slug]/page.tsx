import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, CircleCheck } from "lucide-react";
import { FaGithub } from "react-icons/fa6";
import { getContent } from "@/lib/content";
import { ProjectCover } from "@/components/site/project-cover";
import { Reveal } from "@/components/site/reveal";

const PLACEHOLDER = "__none__";

export async function generateStaticParams() {
  const { projects } = await getContent();
  // Cache Components needs at least one param to validate the route at build time.
  return projects.length ? projects.map((p) => ({ slug: p.slug })) : [{ slug: PLACEHOLDER }];
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { projects } = await getContent();
  const project = projects.find((p) => p.slug === slug);
  if (!project) return { title: "Project not found", robots: { index: false, follow: false } };
  return {
    title: project.title,
    description: project.summary,
    openGraph: project.image ? { images: [project.image] } : undefined,
  };
}

export default function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  return (
    <Suspense fallback={<ProjectSkeleton />}>
      <ProjectDetail params={params} />
    </Suspense>
  );
}

async function ProjectDetail({ params }: { params: PageProps<"/projects/[slug]">["params"] }) {
  const { slug } = await params;
  const { projects } = await getContent();
  const index = projects.findIndex((p) => p.slug === slug);
  if (index === -1) return <ProjectMissing />;

  const project = projects[index];
  const next = projects.length > 1 ? projects[(index + 1) % projects.length] : null;

  return (
    <article className="relative mx-auto max-w-4xl px-6 pt-32 pb-24">
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[500px] bg-grid" />
      <div aria-hidden className="absolute left-1/2 top-0 -z-10 h-80 w-[700px] -translate-x-1/2 rounded-full bg-accent/15 blur-[120px]" />

      <Reveal>
        <Link
          href="/#projects"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-muted transition hover:text-fg"
        >
          <ArrowLeft className="size-4" /> All projects
        </Link>
        <div className="mt-8 flex flex-wrap items-center gap-3 font-mono text-xs text-muted">
          {project.year && <span>{project.year}</span>}
          <span className="text-line">/</span>
          <span className="uppercase tracking-wider text-accent">{project.status.replace("-", " ")}</span>
        </div>
        <h1 className="mt-3 font-display text-5xl font-bold tracking-tight text-balance sm:text-6xl">{project.title}</h1>
        <p className="mt-5 max-w-2xl text-lg text-pretty text-muted">{project.summary}</p>

        <div className="mt-8 flex flex-wrap gap-3">
          {project.live && (
            <a
              href={project.live}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-fg px-5 py-2.5 text-sm font-semibold text-bg transition hover:shadow-[0_0_40px_-6px_rgb(var(--accent))]"
            >
              {project.liveLabel || "Live demo"} <ArrowUpRight className="size-4" />
            </a>
          )}
          {project.github && (
            <a
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 text-sm transition hover:border-white/20"
            >
              <FaGithub className="size-4" /> Source code
            </a>
          )}
        </div>
      </Reveal>

      <Reveal delay={0.1}>
        <ProjectCover
          title={project.title}
          image={project.image}
          large
          className="group mt-12 aspect-[16/9] rounded-3xl border border-line"
        />
      </Reveal>

      <div className="mt-14 grid gap-12 md:grid-cols-[1fr_220px]">
        <Reveal className="space-y-5 text-lg leading-relaxed text-pretty text-fg/80">
          {(project.description || project.summary)
            .split(/\n\s*\n/)
            .filter(Boolean)
            .map((para, i) => (
              <p key={i}>{para}</p>
            ))}

          {project.highlights.length > 0 && (
            <div className="pt-6">
              <h2 className="mb-4 font-display text-2xl font-semibold text-fg">Highlights</h2>
              <ul className="space-y-3">
                {project.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-3 text-base">
                    <CircleCheck className="mt-0.5 size-5 shrink-0 text-accent" />
                    {h}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Reveal>

        {project.tags.length > 0 && (
          <Reveal delay={0.1}>
            <aside className="md:sticky md:top-28">
              <p className="mb-3 font-mono text-xs uppercase tracking-widest text-muted">Built with</p>
              <div className="flex flex-wrap gap-2">
                {project.tags.map((t) => (
                  <span key={t} className="rounded-lg border border-line bg-white/3 px-3 py-1.5 font-mono text-xs">
                    {t}
                  </span>
                ))}
              </div>
            </aside>
          </Reveal>
        )}
      </div>

      {next && (
        <Link
          href={`/projects/${next.slug}`}
          className="group glass mt-20 flex items-center justify-between rounded-3xl p-6 transition hover:border-white/15"
        >
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-muted">Next project</p>
            <p className="mt-1 font-display text-2xl font-semibold">{next.title}</p>
          </div>
          <ArrowRight className="size-6 text-accent transition-transform group-hover:translate-x-1" />
        </Link>
      )}
    </article>
  );
}

function ProjectMissing() {
  return (
    <div className="relative mx-auto grid min-h-[80dvh] max-w-4xl place-items-center px-6 pt-32 pb-24 text-center">
      <div>
        <p className="font-mono text-sm text-accent">error 404</p>
        <h1 className="mt-4 font-display text-5xl font-bold tracking-tight sm:text-6xl">Project not found</h1>
        <p className="mt-4 text-muted">It may have been renamed or removed.</p>
        <Link
          href="/#projects"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-fg px-6 py-3 text-sm font-semibold text-bg"
        >
          <ArrowLeft className="size-4" /> All projects
        </Link>
      </div>
    </div>
  );
}

function ProjectSkeleton() {
  return (
    <div className="mx-auto max-w-4xl animate-pulse px-6 pt-32 pb-24">
      <div className="h-3 w-28 rounded bg-white/10" />
      <div className="mt-10 h-14 w-3/4 rounded-xl bg-white/10" />
      <div className="mt-5 h-5 w-1/2 rounded bg-white/5" />
      <div className="mt-12 aspect-[16/9] rounded-3xl bg-white/5" />
    </div>
  );
}
