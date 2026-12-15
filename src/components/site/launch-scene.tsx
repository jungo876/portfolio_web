"use client";

import gsap from "gsap";
import { useEffect, useRef, useState } from "react";

/* Sizes of the cut-out photos, in their own pixels. */
const ROCKET = { w: 171, h: 995, axis: 86 };
const FLAME = { w: 420, h: 3500, axis: 210, top: 988 };
const CELL = 320;

type Puff = { x: number; y: number; vx: number; vy: number; r: number; grow: number; rot: number; spin: number; age: number; life: number; cell: number; a: number };

const load = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const im = new Image();
    im.onload = () => resolve(im);
    im.onerror = reject;
    im.src = src;
  });

/**
 * Starship on its pad. Pointer movement is thrust: keep moving and it flies, stop and it
 * comes back down and lands. The rocket, flame and smoke are cut from real launch photos.
 * The plain <img> is what shows before JavaScript loads and with reduced motion.
 */
export function LaunchScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rocketRef = useRef<HTMLImageElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = canvasRef.current!;
    const img = rocketRef.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let dead = false;
    let cleanup = () => {};

    Promise.all(["starship", "flame", "puffs", "cloud"].map((n) => load(`/launch/${n}.webp`))).then(([ship, flame, puffs, cloud]) => {
      if (dead) return;
      let W = 0, H = 0, s = 1, padX = 0, padY = 0;
      let energy = 0, throttle = 0, alt = 0, v = 0, dust = 0, emit = 0, running = false, visible = true;
      const lean = { x: 0 };
      const steer = gsap.quickTo(lean, "x", { duration: 0.9, ease: "power2.out" });
      let smoke: Puff[] = [];

      const measure = () => {
        const c = canvas.getBoundingClientRect();
        const r = img.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        W = c.width;
        H = c.height;
        canvas.width = W * dpr;
        canvas.height = H * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        s = r.height / ROCKET.h;
        padX = r.left - c.left + ROCKET.axis * s;
        padY = r.bottom - c.top;
        draw();
      };

      const puff = (near: number) => {
        const side = Math.random() < 0.5 ? -1 : 1;
        const u = ROCKET.h * s;
        smoke.push({
          x: padX + side * Math.random() * u * 0.05,
          y: padY - Math.random() * u * 0.04,
          vx: side * (0.12 + Math.random() * 0.62) * u * near,
          vy: -(0.02 + Math.random() * 0.16) * u,
          r: u * (0.06 + Math.random() * 0.07),
          grow: u * (0.07 + Math.random() * 0.1),
          rot: Math.random() * 6.3,
          spin: side * (0.1 + Math.random() * 0.35),
          age: 0,
          life: 2.6 + Math.random() * 2.6,
          cell: Math.floor(Math.random() * 8),
          a: 0.65 + Math.random() * 0.35,
        });
      };

      const step = (dt: number) => {
        energy *= Math.exp(-dt / 0.9);
        const push = energy > 0.08 ? Math.min(1, 0.45 + energy) : 0;
        const want = push || (alt > 0 ? 0.5 : 0);
        throttle += (want - throttle) * (1 - Math.exp(-dt / (want > throttle ? 0.45 : 0.22)));
        if (push && throttle > 0.42) v += (throttle * 1.5 - 0.5) * H * 0.4 * dt;
        else if (alt > 0) {
          const fall = -Math.min(H * 0.8, Math.max(H * 0.05, alt * 1.1));
          v += (fall - v) * (1 - Math.exp(-dt / 0.35));
        }
        const top = padY + ROCKET.h * s * 1.5;
        alt += v * dt;
        if (alt <= 0) { alt = 0; v = Math.max(0, v); }
        if (alt >= top) { alt = top; v = Math.min(0, v); }

        const near = Math.max(0, 1 - alt / (H * 0.75));
        dust += ((throttle > 0.15 ? near : 0) - dust) * (1 - Math.exp(-dt / (throttle > 0.15 && near > dust ? 1.1 : 2.4)));
        emit += dt * 46 * throttle * near;
        while (emit > 1) { emit--; if (smoke.length < 120) puff(0.35 + near * 0.65); }
        for (const p of smoke) {
          p.age += dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vx *= Math.exp(-dt * 0.9);
          p.r += p.grow * dt;
          p.rot += p.spin * dt;
        }
        smoke = smoke.filter((p) => p.age < p.life);
      };

      const drawPuff = (p: Puff) => {
        const t = p.age / p.life;
        ctx.globalAlpha = p.a * Math.min(1, t * 9) * (1 - t) ** 1.3;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.drawImage(puffs, (p.cell % 4) * CELL, Math.floor(p.cell / 4) * CELL, CELL, CELL, -p.r, -p.r, p.r * 2, p.r * 2);
        ctx.restore();
      };

      function draw() {
        ctx!.clearRect(0, 0, W, H);
        if (dust > 0.01) {
          const w = ROCKET.h * s * (1.1 + dust * 1.5);
          const h = (w * cloud.height) / cloud.width * (0.35 + dust * 0.65);
          ctx!.globalAlpha = Math.min(1, dust * 1.5) * 0.95;
          ctx!.drawImage(cloud, padX - w * 0.47, padY + 14 - h, w, h);
        }
        smoke.forEach((p, i) => i % 3 === 0 && drawPuff(p));
        ctx!.save();
        ctx!.translate(padX + lean.x * Math.min(1, alt / H) * 60, padY - alt);
        ctx!.rotate(lean.x * Math.min(1, (alt / H) * 2) * 0.09);
        if (throttle > 0.03) {
          const len = Math.min(1, throttle) * (0.52 + Math.random() * 0.05);
          const wide = 0.94 + Math.random() * 0.1;
          ctx!.globalAlpha = Math.min(1, throttle * 2.4);
          ctx!.drawImage(flame, -FLAME.axis * s * wide, (FLAME.top - ROCKET.h) * s, FLAME.w * s * wide, FLAME.h * s * len);
        }
        ctx!.globalAlpha = 1;
        ctx!.drawImage(ship, -ROCKET.axis * s, -ROCKET.h * s, ROCKET.w * s, ROCKET.h * s);
        ctx!.restore();
        smoke.forEach((p, i) => i % 3 !== 0 && drawPuff(p));
        ctx!.globalAlpha = 1;
      }

      const tick = (_: number, ms: number) => {
        const dt = Math.min(ms / 1000, 0.05);
        step(dt);
        draw();
        // Nothing left to animate: go fully idle until the pointer moves again.
        if (energy < 0.02 && alt === 0 && throttle < 0.02 && dust < 0.01 && smoke.length === 0) stop();
      };
      const start = () => { if (!running && visible) { running = true; gsap.ticker.add(tick); } };
      const stop = () => { running = false; gsap.ticker.remove(tick); };

      let px = -1, py = -1;
      const kick = (d: number) => { energy = Math.min(1.1, energy + d / (window.innerWidth * 0.5 + 200)); start(); };
      const onMove = (e: PointerEvent) => {
        if (!visible) return;
        if (px >= 0) kick(Math.min(160, Math.hypot(e.clientX - px, e.clientY - py)));
        px = e.clientX;
        py = e.clientY;
        steer((e.clientX / window.innerWidth - 0.5) * 2);
      };
      let sy = window.scrollY;
      const touch = window.matchMedia("(pointer: coarse)").matches;
      const onScroll = () => { if (visible && touch) kick(Math.min(60, Math.abs(window.scrollY - sy))); sy = window.scrollY; };
      const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (!visible) stop(); else if (alt > 0 || smoke.length) start(); });
      const ro = new ResizeObserver(measure);

      measure();
      setLive(true);
      io.observe(canvas);
      ro.observe(canvas);
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("scroll", onScroll, { passive: true });
      cleanup = () => {
        stop();
        io.disconnect();
        ro.disconnect();
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("scroll", onScroll);
      };
    }, () => {});

    return () => { dead = true; cleanup(); };
  }, []);

  return (
    <>
      <img ref={rocketRef} src="/launch/starship.webp" alt="" width={171} height={995} className="launch-rocket" style={{ opacity: live ? 0 : 1 }} />
      <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
    </>
  );
}
