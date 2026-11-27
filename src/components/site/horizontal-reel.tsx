"use client";

import { motion, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";

/**
 * Pins its content while you scroll down, and slides the track sideways instead.
 * The section's height is computed from the track width so the scroll distance matches.
 */
export function HorizontalReel({ header, children }: { header: ReactNode; children: ReactNode }) {
  const section = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const distance = useMotionValue(0);

  useEffect(() => {
    const el = track.current;
    const sec = section.current;
    if (!el || !sec) return;
    const measure = () => {
      const d = Math.max(0, el.scrollWidth - window.innerWidth);
      distance.set(d);
      sec.style.height = `calc(100dvh + ${d}px)`;
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [distance]);

  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });
  const x = useTransform(() => -smooth.get() * distance.get());
  const bar = useTransform(smooth, [0, 1], [0, 1]);

  return (
    <div ref={section} className="relative">
      <div className="sticky top-0 flex h-dvh flex-col justify-center overflow-hidden">
        <div className="mx-auto mb-10 w-full max-w-6xl px-6">{header}</div>
        <motion.div
          ref={track}
          style={{ x }}
          className="flex w-max gap-5 pr-[10vw] pl-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))] will-change-transform"
        >
          {children}
        </motion.div>
        <div className="mx-auto mt-10 w-full max-w-6xl px-6">
          <div className="h-px w-full bg-white/10">
            <motion.div style={{ scaleX: bar }} className="h-px origin-left bg-linear-to-r from-accent to-accent-2" />
          </div>
        </div>
      </div>
    </div>
  );
}
