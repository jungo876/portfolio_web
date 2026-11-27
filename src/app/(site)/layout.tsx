import { getContent } from "@/lib/content";
import { visibleSections } from "@/lib/sections";
import { initials } from "@/lib/utils";
import { Cursor } from "@/components/site/cursor";
import { CursorGlow, ScrollProgress } from "@/components/site/effects";
import { Footer } from "@/components/site/footer";
import { Navbar } from "@/components/site/navbar";
import { Preloader } from "@/components/site/preloader";
import { SmoothScroll } from "@/components/site/smooth-scroll";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const content = await getContent();
  const { profile, projects, socials } = content;
  const brand = profile.name.split(" ")[0] || initials(profile.name);

  const palette = {
    sections: visibleSections(content).map((s) => ({ id: s.id, label: s.label })),
    projects: projects.map((p) => ({ slug: p.slug, title: p.title, summary: p.summary })),
    socials: socials.filter((s) => s.url).map((s) => ({ platform: s.platform, url: s.url })),
    email: profile.email,
    resumeUrl: profile.resumeUrl,
  };

  return (
    <div className="noise relative min-h-dvh overflow-x-clip">
      <a
        href="#main"
        className="sr-only fixed top-4 left-4 z-[110] rounded-full bg-fg px-4 py-2 text-sm font-semibold text-bg focus:not-sr-only"
      >
        Skip to content
      </a>
      <Preloader name={brand} />
      <SmoothScroll />
      <ScrollProgress />
      <CursorGlow />
      <Cursor />
      <Navbar brand={brand} mark={initials(profile.name)} palette={palette} />
      <main id="main" className="relative z-10">{children}</main>
      <Footer name={profile.name} />
    </div>
  );
}
