import { getContent } from "@/lib/content";
import { siteUrl } from "@/lib/site";
import { visibleSections } from "@/lib/sections";
import { About } from "@/components/site/sections/about";
import { Achievements } from "@/components/site/sections/achievements";
import { Contact } from "@/components/site/sections/contact";
import { Hero } from "@/components/site/sections/hero";
import { Projects } from "@/components/site/sections/projects";

export default async function HomePage() {
  const content = await getContent();
  const on = new Set<string>(visibleSections(content).map((s) => s.id));
  const { profile } = content;

  // Structured data so search engines understand who this page is about.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.roles[0],
    description: profile.tagline,
    url: siteUrl(),
    ...(profile.email && { email: `mailto:${profile.email}` }),
    ...(profile.avatar && { image: profile.avatar }),
    ...(profile.location && { address: { "@type": "PostalAddress", addressLocality: profile.location } }),
    alumniOf: content.education.map((e) => ({ "@type": "EducationalOrganization", name: e.institution })),
    knowsAbout: content.skills.flatMap((g) => g.skills).slice(0, 30),
    sameAs: content.socials.filter((s) => /^https?:/.test(s.url)).map((s) => s.url),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Hero content={content} />
      {on.has("projects") && <Projects content={content} />}
      {(on.has("about") || on.has("skills") || on.has("journey")) && <About content={content} />}
      {on.has("achievements") && <Achievements content={content} />}
      {on.has("contact") && <Contact content={content} />}
    </>
  );
}
