/**
 * Intro screen, shown once per browser session on a full page load. It's pure CSS:
 * it stays hidden unless the inline script marks <html data-intro="play"> before the
 * first paint, and the counter, scan line and exit wipe are keyframes in globals.css.
 */
import { InlineScript } from "./inline-script";

const INTRO_SCRIPT = `try{var h=document.documentElement,s=sessionStorage;if(s.getItem("intro-seen")){h.dataset.intro="skip"}else{s.setItem("intro-seen","1");h.dataset.intro="play"}}catch(e){document.documentElement.dataset.intro="skip"}`;

export function Preloader({ name }: { name: string }) {
  const lines = ["booting runtime", "compiling projects", "loading achievements", "ready"];
  return (
    <>
      <InlineScript html={INTRO_SCRIPT} />
      <div id="preloader" aria-hidden className="preloader fixed inset-0 z-[100] flex flex-col justify-between overflow-hidden bg-bg p-6 sm:p-10">
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-70" />
        <div className="preloader-scan pointer-events-none absolute inset-x-0 top-0 h-24 bg-linear-to-b from-transparent via-accent/15 to-transparent" />

        <div className="relative flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.3em] text-muted">
          <span>portfolio.sys</span>
          <span className="hidden sm:inline">secure connection established</span>
        </div>

        <div className="relative">
          <div className="overflow-hidden">
            <p className="preloader-name font-display text-[13vw] font-bold leading-[0.85] tracking-tighter sm:text-[9vw]">
              <span className="text-gradient">{name}</span>
            </p>
          </div>
          <ul className="mt-6 space-y-1 font-mono text-xs text-muted">
            {lines.map((l, i) => (
              <li key={l} className="preloader-line" style={{ animationDelay: `${0.1 + i * 0.22}s` }}>
                <span className="text-accent">▸</span> {l}
                {i === lines.length - 1 ? " ✓" : "…"}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative">
          <div className="flex items-end justify-between">
            <span className="preloader-count font-display text-6xl font-bold tabular-nums sm:text-8xl" />
            <span className="mb-2 font-mono text-xs text-muted">%</span>
          </div>
          <div className="mt-4 h-px w-full bg-white/10">
            <div className="preloader-bar h-px origin-left bg-linear-to-r from-accent to-accent-2" />
          </div>
        </div>
      </div>
    </>
  );
}
