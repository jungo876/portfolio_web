"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { useIntroDelay } from "./motion";

/** Fades, lifts and un-blurs its children the first time they scroll into view. */
export function Reveal({
  children,
  delay = 0,
  y = 28,
  x = 0,
  scale = 1,
  intro = false,
  className,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  x?: number;
  scale?: number;
  /** Wait for the intro preloader before animating (hero content). */
  intro?: boolean;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const introDelay = useIntroDelay();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y, x, scale, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, x: 0, scale: 1, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.9, delay: delay + (intro ? introDelay : 0), ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
