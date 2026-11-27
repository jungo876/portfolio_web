import { ArrowUpRight, FileText, Mail } from "lucide-react";
import type { Content } from "@/lib/schema";
import { CopyButton } from "../effects";
import { Magnetic, ScrollScale, SplitText } from "../motion";
import { Reveal } from "../reveal";
import { PLATFORM_LABELS, SocialIcon, socialHref } from "../social-icon";

export function Contact({ content, index }: { content: Content; index: string }) {
  const { profile, socials } = content;
  return (
    <section id="contact" className="relative mx-auto max-w-6xl px-4 py-32 sm:px-6">
      <ScrollScale>
        <div className="border-gradient relative overflow-hidden rounded-[2rem] bg-white/2 px-6 py-20 text-center sm:px-16 sm:py-28">
          <div aria-hidden className="absolute inset-0 bg-grid opacity-60" />
          <div aria-hidden className="absolute -bottom-32 left-1/2 h-72 w-[700px] -translate-x-1/2 rounded-full bg-accent/25 blur-[120px]" />
          <div className="relative">
            <Reveal y={10}>
              <p className="font-mono text-xs uppercase tracking-[0.25em] text-accent">
                <span className="text-muted">{index}</span> {"//"} contact
              </p>
            </Reveal>
            <h2 className="mx-auto mt-5 max-w-4xl font-display text-5xl font-bold tracking-tight text-balance sm:text-7xl">
              <SplitText text="Let's build something" />{" "}
              <SplitText text="amazing" delay={0.2} wordClassName="text-gradient" /> <SplitText text="together." delay={0.3} />
            </h2>
            <Reveal delay={0.3}>
              <p className="mx-auto mt-6 max-w-xl text-pretty text-muted">
                Whether it&apos;s an internship, a freelance project, a hackathon team or just a chat about tech, my inbox is
                always open.
              </p>
            </Reveal>

            <Reveal delay={0.4} className="mt-10 flex flex-wrap items-center justify-center gap-3">
              {profile.email && (
                <Magnetic>
                  <a
                    href={`mailto:${profile.email}`}
                    className="group inline-flex items-center gap-2 rounded-full bg-fg px-7 py-3.5 text-sm font-semibold text-bg transition-shadow hover:shadow-[0_0_50px_-6px_rgb(var(--accent))]"
                  >
                    <Mail className="size-4" /> Say hello
                    <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </Magnetic>
              )}
              {profile.email && <CopyButton value={profile.email} className="py-3.5" />}
              {profile.resumeUrl && (
                <Magnetic>
                  <a
                    href={profile.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-line px-6 py-3.5 text-sm transition hover:border-white/20"
                  >
                    <FileText className="size-4" /> Résumé
                  </a>
                </Magnetic>
              )}
            </Reveal>

            {socials.length > 0 && (
              <Reveal delay={0.5} className="mt-10 flex flex-wrap justify-center gap-2">
                {socials.map((s) => (
                  <Magnetic key={s.id} strength={0.25}>
                    <a
                      href={socialHref(s.platform, s.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-line bg-white/2 px-4 py-2 text-sm text-muted transition-colors hover:border-accent/40 hover:text-fg"
                    >
                      <SocialIcon platform={s.platform} className="size-4" />
                      {PLATFORM_LABELS[s.platform]}
                    </a>
                  </Magnetic>
                ))}
              </Reveal>
            )}
          </div>
        </div>
      </ScrollScale>
    </section>
  );
}
