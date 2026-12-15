import type { Content } from "@/lib/schema";
import { LaunchScene } from "../launch-scene";
import { ContactLinks } from "../links";

export function Hero({ content }: { content: Content }) {
  const { profile, education } = content;
  const [first, ...rest] = profile.name.trim().split(/\s+/);
  const last = rest.join(" ");
  const edu = education.find((e) => e.current) ?? education[0];
  const study = edu && [[edu.degree, edu.field].filter(Boolean).join(" "), edu.institution, edu.end && `${edu.current ? "graduating " : ""}${edu.end.slice(0, 4)}`].filter(Boolean).join(", ");

  return (
    <section id="top" className="hero">
      <div className="hero-sky">
        <img src="/launch/sky.webp" alt="" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover object-[50%_30%]" />
        <h1 className="hero-name" aria-label={profile.name}>
          <span aria-hidden>{first}</span>
          <span aria-hidden className="hero-gap" />
          {last && <span aria-hidden>{last}</span>}
        </h1>
        <LaunchScene />
      </div>

      <div className="hero-water">
        <img src="/launch/shore.webp" alt="" className="hero-shore" />
        <div className="wrap relative grid gap-x-16 gap-y-6 md:grid-cols-[1.5fr_1fr]">
          <div>
            <p className="max-w-[34ch] text-2xl leading-snug font-medium text-balance sm:text-3xl">{profile.tagline}</p>
            <p className="launch-hint mt-5 text-base opacity-80" />
          </div>
          <div className="text-lg leading-relaxed md:pt-1">
            {study && <p>{study}</p>}
            {profile.available && <p>{profile.availabilityText || "Available for work"}</p>}
            <ContactLinks content={content} className="mt-3" />
          </div>
        </div>
      </div>
    </section>
  );
}
