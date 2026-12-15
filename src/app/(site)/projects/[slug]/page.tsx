import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getContent } from "@/lib/content";
import { projectShots, splitTitle } from "@/lib/shots";
import { ProjectLinks } from "@/components/site/project-links";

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

  const { name, kind } = splitTitle(project.title);
  const { wide, phone } = projectShots(project);
  const body = (project.description || project.summary).split(/\n\s*\n/).filter(Boolean);

  return (
    <article className="wrap pt-32 pb-24">
      <h1 className="text-5xl leading-none font-bold tracking-tight text-balance sm:text-7xl">{name}</h1>
      <p className="mt-3 text-2xl font-medium">{[kind, project.year].filter(Boolean).join(", ")}</p>
      <p className="mt-6 max-w-[56ch] text-xl leading-relaxed">{project.summary}</p>
      <div className="mt-8"><ProjectLinks p={project} more={false} /></div>

      {wide[0] && <img src={wide[0]} alt={`Screenshot of ${name}`} className="shot mt-14" />}

      <div className="mt-14 grid gap-x-16 gap-y-12 lg:grid-cols-[1.5fr_1fr]">
        <div className="max-w-[64ch] space-y-5 text-lg leading-relaxed">
          {body.map((t, i) => <p key={i}>{t}</p>)}
        </div>
        <div>
          {project.highlights.length > 0 && (
            <>
              <h2 className="text-2xl font-bold">In short</h2>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-lg leading-snug">
                {project.highlights.map((h) => <li key={h}>{h}</li>)}
              </ul>
            </>
          )}
          {project.tags.length > 0 && (
            <>
              <h2 className="mt-8 text-2xl font-bold">Built with</h2>
              <p className="mt-3 text-lg">{project.tags.join(", ")}</p>
            </>
          )}
        </div>
      </div>

      {(wide.length > 1 || phone) && (
        <div className="mt-16 flex flex-wrap items-start gap-6">
          {wide.slice(1).map((src, i) => <img key={src} src={src} alt={`${name}, screen ${i + 2}`} loading="lazy" className="shot min-w-[min(100%,26rem)] flex-1" />)}
          {phone && <img src={phone} alt={`${name} on a phone`} loading="lazy" className="shot w-52" />}
        </div>
      )}

      {next && (
        <p className="mt-20 text-2xl">
          Next: <Link href={`/projects/${next.slug}`} className="link font-semibold">{splitTitle(next.title).name}</Link>
        </p>
      )}
    </article>
  );
}

function ProjectMissing() {
  return (
    <div className="wrap min-h-[70svh] pt-40 pb-24">
      <h1 className="text-5xl font-bold tracking-tight">Project not found</h1>
      <p className="mt-4 text-xl">It may have been renamed or removed.</p>
      <p className="mt-6 text-xl"><Link href="/#projects" className="link">See all projects</Link></p>
    </div>
  );
}

function ProjectSkeleton() {
  return <div className="wrap min-h-screen pt-32 text-xl" role="status">Loading project…</div>;
}
