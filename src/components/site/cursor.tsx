"use client";

import { useEffect, useRef } from "react";
import { introRemaining } from "./motion";

/**
 * Custom cursor: a precise dot + a trailing ring that grows over links/buttons
 * and shows a label over elements with data-cursor="View" (desktop only).
 */
export function Cursor() {
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  // Mark the intro as finished so it never replays during client navigation.
  useEffect(() => {
    const html = document.documentElement;
    if (html.dataset.intro !== "play") return;
    const t = setTimeout(() => (html.dataset.intro = "done"), (introRemaining() + 1) * 1000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = ring.current!;
    const d = dot.current!;
    const l = label.current!;
    const html = document.documentElement;
    html.classList.add("has-cursor");

    let mx = -100;
    let my = -100;
    let rx = mx;
    let ry = my;
    let scale = 1;
    let target = 1;
    let visible = false;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      d.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`;
      if (!visible) {
        visible = true;
        rx = mx;
        ry = my;
        r.style.opacity = "1";
        d.style.opacity = "1";
      }
    };
    const onOver = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.("a, button, [data-cursor], input, textarea, select, label");
      if (!el) {
        target = 1;
        r.dataset.state = "";
        l.textContent = "";
        if (visible) d.style.opacity = "1";
        return;
      }
      if (el.matches("input, textarea, select")) {
        target = 0;
        r.dataset.state = "";
        return;
      }
      const text = el.getAttribute("data-cursor");
      if (text) {
        target = 2.6;
        r.dataset.state = "label";
        l.textContent = text;
        if (visible) d.style.opacity = "0";
      } else {
        target = 1.8;
        r.dataset.state = "hover";
        l.textContent = "";
        if (visible) d.style.opacity = "1";
      }
    };
    const onDown = () => (target *= 0.8);
    const onUp = () => (target /= 0.8);
    const onLeave = () => {
      visible = false;
      r.style.opacity = "0";
      d.style.opacity = "0";
    };

    const loop = () => {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      scale += (target - scale) * 0.18;
      r.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%) scale(${scale})`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      html.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <>
      <div
        ref={ring}
        aria-hidden
        className="group/cursor pointer-events-none fixed left-0 top-0 z-[95] grid size-9 place-items-center rounded-full border border-white/50 opacity-0 transition-[background-color,border-color,opacity] duration-300 data-[state=hover]:border-accent data-[state=hover]:bg-accent/10 data-[state=label]:border-transparent data-[state=label]:bg-accent"
      >
        <span
          ref={label}
          className="font-mono text-[5px] font-bold uppercase tracking-wider text-black opacity-0 group-data-[state=label]/cursor:opacity-100"
        />
      </div>
      <div
        ref={dot}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[96] size-1.5 rounded-full bg-white opacity-0 mix-blend-difference"
      />
    </>
  );
}
