"use client";

import {
  animate,
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  type MotionValue,
} from "motion/react";
import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

/* ------------------------------------------------------------------ */
/* Intro timing — content waits for the preloader on the first visit. */
/* ------------------------------------------------------------------ */
const noop = () => () => {};
/** Seconds after navigation start when the preloader curtain has lifted (see .preloader in globals.css). */
export const INTRO_END = 1.35;
let introCache: number | null = null;

/** Time left until the intro finishes, measured from page load (not hydration), so they stay in sync. */
export function introRemaining() {
  if (typeof document === "undefined" || document.documentElement.dataset.intro !== "play") return 0;
  if (introCache === null) introCache = Math.max(0, INTRO_END - performance.now() / 1000);
  return introCache;
}

export function useIntroDelay() {
  return useSyncExternalStore(noop, introRemaining, () => INTRO_END);
}

/* ------------------------------------------------------------------ */
/* SplitText — words slide up from behind a mask, one after another.  */
/* ------------------------------------------------------------------ */
export function SplitText({
  text,
  className,
  wordClassName,
  delay = 0,
  stagger = 0.06,
  intro = false,
  by = "word",
}: {
  text: string;
  className?: string;
  wordClassName?: string;
  delay?: number;
  stagger?: number;
  intro?: boolean;
  by?: "word" | "char";
}) {
  const introDelay = useIntroDelay();
  const reduce = useReducedMotion();
  const words = text.split(" ").filter(Boolean);
  const start = delay + (intro ? introDelay : 0);

  return (
    <motion.span
      className={cn("inline", className)}
      aria-label={text}
      initial={reduce ? "show" : "hidden"}
      whileInView="show"
      viewport={{ once: true, margin: "-8% 0px" }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: start } } }}
    >
      {words.map((word, wi) => (
        <span key={wi} aria-hidden className="inline-block overflow-hidden pb-[0.14em] mb-[-0.14em] align-bottom">
          {by === "char" ? (
            word.split("").map((ch, ci) => (
              <motion.span
                key={ci}
                className={cn("inline-block will-change-transform", wordClassName)}
                variants={{
                  hidden: { y: "115%", rotate: 8 },
                  show: { y: "0%", rotate: 0, transition: { duration: 0.9, ease: EASE } },
                }}
              >
                {ch}
              </motion.span>
            ))
          ) : (
            <motion.span
              className={cn("inline-block will-change-transform", wordClassName)}
              variants={{
                hidden: { y: "115%", rotate: 4 },
                show: { y: "0%", rotate: 0, transition: { duration: 0.85, ease: EASE } },
              }}
            >
              {word}
            </motion.span>
          )}
          {wi < words.length - 1 && <span className="inline-block">&nbsp;</span>}
        </span>
      ))}
    </motion.span>
  );
}

/* ------------------------------------------------------------------ */
/* ScrollText — each word lights up as you scroll through the block.  */
/* ------------------------------------------------------------------ */
function ScrollWord({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  const blur = useTransform(progress, range, ["blur(3px)", "blur(0px)"]);
  return (
    <motion.span style={{ opacity, filter: blur }} className="inline">
      {children}{" "}
    </motion.span>
  );
}

export function ScrollText({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.5"] });
  const words = text.split(/\s+/).filter(Boolean);
  if (reduce)
    return (
      <p ref={ref} className={className}>
        {text}
      </p>
    );
  return (
    <p ref={ref} className={className}>
      {words.map((w, i) => (
        <ScrollWord key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
          {w}
        </ScrollWord>
      ))}
    </p>
  );
}

/* ------------------------------------------------------------------ */
/* VelocityMarquee — giant text that speeds up with your scroll.      */
/* ------------------------------------------------------------------ */
const wrap = (min: number, max: number, v: number) => {
  const r = max - min;
  return ((((v - min) % r) + r) % r) + min;
};

export function VelocityMarquee({
  items,
  baseVelocity = 3,
  className,
}: {
  items: string[];
  baseVelocity?: number;
  className?: string;
}) {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smooth = useSpring(velocity, { damping: 50, stiffness: 400 });
  const factor = useTransform(smooth, [0, 1000], [0, 4], { clamp: false });
  const x = useTransform(baseX, (v) => `${wrap(-25, -50, v)}%`);
  const direction = useRef(1);
  const reduce = useReducedMotion();

  useAnimationFrame((_, delta) => {
    if (reduce) return;
    let moveBy = direction.current * baseVelocity * (delta / 1000);
    const f = factor.get();
    if (f < 0) direction.current = -1;
    else if (f > 0) direction.current = 1;
    moveBy += direction.current * moveBy * f;
    baseX.set(baseX.get() + moveBy);
  });

  const line = items.join("  ✦  ") + "  ✦  ";
  return (
    <div className={cn("overflow-hidden whitespace-nowrap", className)} aria-hidden>
      <motion.div style={{ x }} className="flex w-max">
        {[0, 1, 2, 3].map((k) => (
          <span key={k} className="pr-6">
            {line}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Magnetic — children drift towards the cursor on hover.             */
/* ------------------------------------------------------------------ */
export function Magnetic({ children, strength = 0.35, className }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useSpring(0, { stiffness: 200, damping: 15, mass: 0.4 });
  const y = useSpring(0, { stiffness: 200, damping: 15, mass: 0.4 });

  return (
    <motion.div
      ref={ref}
      style={{ x, y }}
      className={cn("inline-block", className)}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* CountUp — numbers tick up when they scroll into view.              */
/* ------------------------------------------------------------------ */
export function CountUp({ value, suffix = "", className }: { value: number; suffix?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });

  useEffect(() => {
    if (!inView || !ref.current) return;
    const el = ref.current;
    const controls = animate(0, value, {
      duration: 1.6,
      ease: EASE,
      onUpdate: (v) => {
        el.textContent = `${Math.round(v)}${suffix}`;
      },
    });
    return () => controls.stop();
  }, [inView, value, suffix]);

  return (
    <span ref={ref} className={className}>
      0{suffix}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* MaskLine — a whole line rises from behind a mask (keeps gradients). */
/* ------------------------------------------------------------------ */
export function MaskLine({
  children,
  delay = 0,
  intro = false,
  className,
}: {
  children: ReactNode;
  delay?: number;
  intro?: boolean;
  className?: string;
}) {
  const introDelay = useIntroDelay();
  const reduce = useReducedMotion();
  return (
    <span className={cn("block overflow-hidden pb-[0.08em]", className)}>
      <motion.span
        className="block will-change-transform"
        initial={reduce ? false : { y: "110%", skewY: 6 }}
        whileInView={{ y: "0%", skewY: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 1.1, delay: delay + (intro ? introDelay : 0), ease: EASE }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Tilt — 3D tilt that follows the cursor.                            */
/* ------------------------------------------------------------------ */
export function Tilt({ children, className, max = 10 }: { children: ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const rx = useSpring(0, { stiffness: 150, damping: 18 });
  const ry = useSpring(0, { stiffness: 150, damping: 18 });
  return (
    <div style={{ perspective: 1200 }} className={className}>
      <motion.div
        ref={ref}
        style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse" || !ref.current) return;
          const r = ref.current.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          ry.set(px * max * 2);
          rx.set(-py * max * 2);
        }}
        onPointerLeave={() => {
          rx.set(0);
          ry.set(0);
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* HeroStage — hero zooms out, fades & blurs as you scroll past it.   */
/* ------------------------------------------------------------------ */
export function HeroStage({
  background,
  children,
  className,
}: {
  background: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "35%"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.86]);
  const opacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const blur = useTransform(scrollYProgress, [0, 0.75], ["blur(0px)", "blur(10px)"]);
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "20%"]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.15]);

  return (
    <section id="top" ref={ref} className={className}>
      <motion.div style={{ y: bgY, scale: bgScale }} className="absolute inset-0">
        {background}
      </motion.div>
      <motion.div style={{ y, scale, opacity, filter: blur }} className="relative w-full will-change-transform">
        {children}
      </motion.div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* DrawnTimeline — the timeline's line draws itself as you scroll.    */
/* ------------------------------------------------------------------ */
export function DrawnTimeline({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 55%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const top = useTransform(scaleY, (v) => `${v * 100}%`);
  return (
    <div ref={ref} role="list" className="relative space-y-6 pl-8">
      <span aria-hidden className="absolute top-0 left-0 h-full w-px bg-white/10" />
      <motion.span
        aria-hidden
        style={{ scaleY }}
        className="absolute top-0 left-0 h-full w-px origin-top bg-linear-to-b from-accent via-accent-2 to-accent"
      />
      <motion.span
        aria-hidden
        style={{ top }}
        className="absolute left-0 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent shadow-[0_0_20px_4px_rgb(var(--accent)/0.7)]"
      />
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* ScrollScale — grows from small & rounded to full size on scroll.   */
/* ------------------------------------------------------------------ */
export function ScrollScale({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.82, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [0.3, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [80, 0]);
  return (
    <motion.div ref={ref} style={{ scale, opacity, y }} className={className}>
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Parallax — moves its children at a different speed than the page. */
/* ------------------------------------------------------------------ */
export function Parallax({ children, speed = 0.2, className }: { children: ReactNode; speed?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [`${speed * 100}%`, `${-speed * 100}%`]);
  return (
    <motion.div ref={ref} style={{ y }} className={className}>
      {children}
    </motion.div>
  );
}
