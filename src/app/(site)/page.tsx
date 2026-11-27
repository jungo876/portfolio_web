import { Fragment } from "react";
import { getContent } from "@/lib/content";
import { siteUrl } from "@/lib/site";
import { visibleSections } from "@/lib/sections";
import type { SectionId } from "@/lib/site";
import type { Content } from "@/lib/schema";
import { VelocityMarquee } from "@/components/site/motion";
import { About } from "@/components/site/sections/about";
import { Achievements } from "@/components/site/sections/achievements";
import { Contact } from "@/components/site/sections/contact";
import { Hero } from "@/components/site/sections/hero";
import { Journey } from "@/components/site/sections/journey";
import { Projects } from "@/components/site/sections/projects";
import { Skills } from "@/components/site/sections/skills";

const RENDER: Record<SectionId, (p: { content: Content; index: string }) => React.ReactNode> = {
  about: About,
  skills: Skills,
  projects: Projects,
  journey: Journey,
  achievements: Achievements,
  contact: Contact,
};

export default async function HomePage() {
  const content = await getContent();
  const sections = visibleSections(content);
  const roles = content.profile.roles.length ? content.profile.roles : ["Developer"];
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

      <div className="relative z-10 -mx-[5%] w-[110%] -rotate-2 border-y border-line bg-surface/90 py-5 backdrop-blur">
        <VelocityMarquee
          items={roles}
          baseVelocity={-2}
          className="font-display text-5xl font-bold tracking-tight uppercase text-outline sm:text-7xl"
        />
      </div>

      {sections.map((s, i) => {
        const Section = RENDER[s.id];
        return (
          <Fragment key={s.id}>
            {s.id === "contact" && (
              <VelocityMarquee
                items={["Open to opportunities", "Let's talk", "Build · Ship · Repeat"]}
                baseVelocity={2.5}
                className="mt-10 font-display text-6xl font-bold tracking-tight uppercase text-outline sm:text-8xl"
              />
            )}
            <Section content={content} index={String(i + 1).padStart(2, "0")} />
          </Fragment>
        );
      })}
    </>
  );
}
