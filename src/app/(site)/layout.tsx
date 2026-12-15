import { getContent } from "@/lib/content";
import { visibleSections } from "@/lib/sections";
import { Footer } from "@/components/site/footer";
import { Nav } from "@/components/site/nav";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const content = await getContent();
  const { profile } = content;
  const links = visibleSections(content).filter((s) => ["projects", "about", "contact"].includes(s.id));
  const order = ["projects", "about", "contact"];
  links.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));

  return (
    <div className="site">
      <a href="#main" className="sr-only z-50 rounded bg-ink px-4 py-2 font-semibold text-white focus:not-sr-only focus:absolute focus:top-3 focus:left-3">Skip to content</a>
      <Nav name={profile.name} sections={links.map((s) => ({ id: s.id, label: s.label }))} resumeUrl={profile.resumeUrl} />
      <main id="main">{children}</main>
      <Footer name={profile.name} />
    </div>
  );
}
