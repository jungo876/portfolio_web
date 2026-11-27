"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect } from "react";
import { setLenis } from "@/lib/scroll";

/** Buttery inertia scrolling (desktop). Anchor links (#projects) glide to their section. */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      autoRaf: true,
      anchors: { offset: -24, duration: 1.4 },
      prevent: (node) => node.closest("[data-lenis-prevent]") !== null,
    });
    setLenis(lenis);
    if (window.location.hash) {
      const id = decodeURIComponent(window.location.hash.slice(1));
      setTimeout(() => {
        const el = document.getElementById(id);
        if (el) lenis.scrollTo(el, { offset: -24, immediate: true });
      }, 50);
    }
    return () => {
      setLenis(null);
      lenis.destroy();
    };
  }, []);
  return null;
}
