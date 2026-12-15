import type { Content } from "@/lib/schema";
import { ContactLinks } from "../links";

export function Contact({ content }: { content: Content }) {
  const { profile } = content;
  return (
    <section id="contact" className="relative flex min-h-[92svh] items-end overflow-hidden bg-ink text-white">
      <img src="/launch/orbit.webp" alt="A Starship launch photographed from the International Space Station, its trail rising over the Texas coast" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-3/4 bg-linear-to-t from-ink to-transparent" />
      <div className="wrap relative pb-16 sm:pb-20">
        <h2 className="heading">{(profile.available && profile.availabilityText) || "Contact"}</h2>
        {profile.email ? (
          <p className="mt-5">
            <a href={`mailto:${profile.email}`} className="text-[clamp(1.35rem,5.2vw,3.5rem)] font-semibold tracking-tight underline decoration-2 underline-offset-[0.15em]">{profile.email}</a>
          </p>
        ) : null}
        <ContactLinks content={{ ...content, profile: { ...profile, email: "" } }} className="mt-7 text-xl" />
      </div>
    </section>
  );
}
