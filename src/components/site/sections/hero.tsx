import { ArrowDown, ArrowUpRight, FileText, GraduationCap, MapPin } from "lucide-react";
import type { Content } from "@/lib/schema";
import { HeroCanvas } from "../hero-canvas";
import { HeroStage, Magnetic, MaskLine, SplitText, Tilt } from "../motion";
import { Reveal } from "../reveal";
import { PLATFORM_LABELS, SocialIcon, socialHref } from "../social-icon";
import { Typewriter } from "../typewriter";

export function Hero({ content }: { content: Content }) {
  const { profile, socials, education, projects } = content;
  const edu = education.find((e) => e.current) ?? education[0];
  const gradYear = edu?.end?.slice(0, 4);
  const [firstName, ...rest] = profile.name.trim().split(/\s+/);
  const lastName = rest.join(" ");

  const json: [string, string][] = [["name", profile.name], ["role", profile.roles[0] ?? "Developer"]];
  if (edu) {
    if (edu.field) json.push(["studying", [edu.degree, edu.field].filter(Boolean).join(" · ")]);
    json.push(["at", edu.institution]);
  }
  if (profile.location) json.push(["location", profile.location]);
  json.push(["projects_shipped", String(projects.length)]);
  if (profile.focus) json.push(["focus", profile.focus]);

  return (
    <HeroStage
      className="relative flex min-h-dvh items-center overflow-hidden pt-28 pb-20"
      background={
        <>
          <div aria-hidden className="absolute inset-0 bg-grid" />
          <div aria-hidden className="absolute -top-40 left-1/2 h-[560px] w-[900px] -translate-x-1/2 rounded-full bg-accent/20 blur-[140px]" />
          <div aria-hidden className="absolute -right-40 top-1/3 h-[380px] w-[380px] animate-float rounded-full bg-accent-2/15 blur-[120px]" />
          <HeroCanvas />
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-48 bg-linear-to-t from-bg to-transparent" />
        </>
      }
    >
      <div className="mx-auto grid w-full max-w-6xl items-center gap-14 px-6 lg:grid-cols-[1.3fr_1fr]">
        <div>
          {profile.available && (
            <Reveal intro>
              <span className="mb-7 inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1 font-mono text-xs text-emerald-300">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
                </span>
                {profile.availabilityText || "Available for work"}
              </span>
            </Reveal>
          )}

          <Reveal intro delay={0.05} y={10}>
            <p className="mb-4 font-mono text-sm text-muted">
              <span className="text-accent">~$</span> ./hello --world
            </p>
          </Reveal>

          <h1 className="font-display text-[17vw] leading-[0.88] font-bold tracking-tighter sm:text-8xl lg:text-[7.5rem]">
            <MaskLine intro delay={0.1}>
              <span className="text-gradient">{firstName}</span>
            </MaskLine>
            {lastName && (
              <span className="block text-fg/90">
                <SplitText text={lastName} by="char" intro delay={0.3} stagger={0.035} />
              </span>
            )}
          </h1>

          <Reveal intro delay={0.5}>
            <p className="mt-7 h-8 text-xl sm:text-2xl">
              <Typewriter words={profile.roles.length ? profile.roles : ["Developer"]} />
            </p>
          </Reveal>

          <Reveal intro delay={0.6}>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-pretty text-muted">{profile.tagline}</p>
          </Reveal>

          {edu && (
            <Reveal intro delay={0.65}>
              <p className="mt-5 flex max-w-xl flex-wrap items-center gap-x-2 gap-y-1 text-sm text-fg/80">
                <span className="flex items-start gap-2">
                  <GraduationCap className="mt-0.5 size-4 shrink-0 text-accent" />
                  <span>
                    {[edu.degree, edu.field].filter(Boolean).join(" ")}
                    {edu.institution && <span className="text-muted"> @ </span>}
                    {edu.institution}
                  </span>
                </span>
                {gradYear && (
                  <span className="rounded-full border border-accent/30 bg-accent/10 px-2 py-0.5 font-mono text-[11px] text-accent">
                    {edu.current ? "Class of " : "Graduated "}
                    {gradYear}
                  </span>
                )}
              </p>
            </Reveal>
          )}

          <Reveal intro delay={0.7} className="mt-9 flex flex-wrap items-center gap-3">
            <Magnetic>
              <a
                href="#projects"
                className="group inline-flex items-center gap-2 rounded-full bg-fg px-7 py-3.5 text-sm font-semibold text-bg transition-shadow hover:shadow-[0_0_50px_-6px_rgb(var(--accent))]"
              >
                View my work
                <ArrowDown className="size-4 transition-transform group-hover:translate-y-0.5" />
              </a>
            </Magnetic>
            <Magnetic>
              <a
                href="#contact"
                className="border-gradient inline-flex items-center gap-2 rounded-full bg-white/3 px-7 py-3.5 text-sm font-semibold transition hover:bg-white/7"
              >
                Get in touch
                <ArrowUpRight className="size-4" />
              </a>
            </Magnetic>
            {profile.resumeUrl && (
              <a
                href={profile.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full px-4 py-3 text-sm text-muted transition hover:text-fg"
              >
                <FileText className="size-4" /> Résumé
              </a>
            )}
          </Reveal>

          {(socials.length > 0 || profile.location) && (
            <Reveal intro delay={0.8} className="mt-10 flex flex-wrap items-center gap-2">
              {socials.map((s) => (
                <Magnetic key={s.id} strength={0.5}>
                  <a
                    href={socialHref(s.platform, s.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={PLATFORM_LABELS[s.platform]}
                    className="grid size-11 place-items-center rounded-full border border-line bg-white/2 text-muted transition-colors hover:border-accent/50 hover:text-fg"
                  >
                    <SocialIcon platform={s.platform} className="size-4" />
                  </a>
                </Magnetic>
              ))}
              {profile.location && (
                <span className="ml-3 inline-flex items-center gap-1.5 text-sm text-muted">
                  <MapPin className="size-4" /> {profile.location}
                </span>
              )}
            </Reveal>
          )}
        </div>

        {/* Terminal card */}
        <Reveal intro delay={0.6} y={60} scale={0.94} className="hidden lg:block">
          <Tilt max={8}>
            <div className="border-gradient relative rounded-2xl bg-[#090b12]/85 shadow-2xl shadow-black/60 backdrop-blur-xl">
              <div className="flex items-center gap-2 border-b border-line px-4 py-3">
                <span className="size-3 rounded-full bg-[#ff5f57]" />
                <span className="size-3 rounded-full bg-[#febc2e]" />
                <span className="size-3 rounded-full bg-[#28c840]" />
                <span className="ml-3 font-mono text-xs text-muted">~/portfolio — whoami.json</span>
              </div>
              <div className="p-5 font-mono text-[13px] leading-7">
                <p>
                  <span className="text-muted">$ </span>
                  <span className="text-fg">cat whoami.json</span>
                </p>
                <p className="text-fg/60">{"{"}</p>
                {json.map(([k, v], i) => (
                  <Reveal key={k} intro delay={0.9 + i * 0.09} x={-10} y={0}>
                    <p className="truncate pl-5">
                      <span className="text-accent-2">&quot;{k}&quot;</span>
                      <span className="text-fg/60">: </span>
                      <span className="text-accent">&quot;{v}&quot;</span>
                      {i < json.length - 1 && <span className="text-fg/60">,</span>}
                    </p>
                  </Reveal>
                ))}
                <p className="text-fg/60">{"}"}</p>
                <p>
                  <span className="text-muted">$ </span>
                  <span className="inline-block h-4 w-2 translate-y-0.5 animate-blink bg-accent" />
                </p>
              </div>
            </div>
          </Tilt>
        </Reveal>
      </div>

      <a
        href="#about"
        aria-label="Scroll down"
        className="absolute bottom-[-4rem] left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 font-mono text-[10px] uppercase tracking-[0.3em] text-muted sm:flex"
      >
        scroll
        <span className="relative h-12 w-px overflow-hidden bg-white/10">
          <span className="absolute inset-x-0 top-0 h-1/2 animate-[scroll-hint_1.8s_ease-in-out_infinite] bg-accent" />
        </span>
      </a>
    </HeroStage>
  );
}
