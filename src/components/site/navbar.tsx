"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { Command, FileText, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { CommandPalette, type PaletteData } from "./command-palette";

type NavbarProps = { brand: string; mark: string; palette: PaletteData };

/**
 * The current URL is request-time data, so the part that reads it sits inside <Suspense>.
 * The fallback is the same navbar with links that work from any page ("/#section").
 */
export function Navbar(props: NavbarProps) {
  return (
    <Suspense fallback={<NavbarView {...props} onHome={false} />}>
      <RoutedNavbar {...props} />
    </Suspense>
  );
}

function RoutedNavbar(props: NavbarProps) {
  const pathname = usePathname();
  return <NavbarView {...props} onHome={pathname === "/"} />;
}

function NavbarView({ brand, mark, palette, onHome }: NavbarProps & { onHome: boolean }) {
  const [active, setActive] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  // Scroll spy
  useEffect(() => {
    if (!onHome) return;
    const els = palette.sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => Boolean(el));
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [onHome, palette.sections]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // ⌘K / Ctrl+K
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const setPalette = useCallback((open: boolean) => setPaletteOpen(open), []);
  const href = (id: string) => (onHome ? `#${id}` : `/#${id}`);
  const current = onHome ? active : "";

  return (
    <>
      <header className="fixed inset-x-0 top-4 z-50 flex justify-center px-4">
        <nav
          className={cn(
            "flex w-full max-w-5xl items-center justify-between gap-4 rounded-full border px-3 py-2 transition-all duration-500",
            scrolled
              ? "border-white/10 bg-[#07080d]/75 shadow-lg shadow-black/30 backdrop-blur-xl"
              : "border-transparent bg-transparent",
          )}
        >
          <Link href="/" className="group flex items-center gap-2 pl-2 font-display text-base font-semibold tracking-tight">
            <span className="grid size-8 place-items-center rounded-full bg-linear-to-br from-accent to-accent-2 font-mono text-xs font-bold text-black transition-transform group-hover:rotate-12">
              {mark}
            </span>
            <span className="hidden sm:inline">{brand}</span>
          </Link>

          <ul className="hidden items-center gap-1 md:flex">
            {palette.sections.map((s) => (
              <li key={s.id} className="relative">
                <a
                  href={href(s.id)}
                  className={cn(
                    "relative z-10 block rounded-full px-3.5 py-1.5 text-sm transition-colors",
                    current === s.id ? "text-fg" : "text-muted hover:text-fg",
                  )}
                >
                  {s.label}
                </a>
                {current === s.id && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-full bg-white/7"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="flex items-center gap-2 rounded-full border border-line bg-white/3 px-3 py-1.5 font-mono text-xs text-muted transition hover:border-white/20 hover:text-fg"
              aria-label="Open command palette"
            >
              <Command className="size-3.5" />
              <span className="hidden sm:inline">Ctrl K</span>
            </button>
            {palette.resumeUrl && (
              <a
                href={palette.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden items-center gap-1.5 rounded-full bg-fg px-4 py-1.5 text-xs font-semibold text-bg transition hover:shadow-[0_0_30px_-6px_rgb(var(--accent))] sm:inline-flex"
              >
                <FileText className="size-3.5" /> Résumé
              </a>
            )}
            <button
              type="button"
              className="grid size-9 place-items-center rounded-full border border-line md:hidden"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Toggle menu"
            >
              {menuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="fixed inset-x-4 top-20 z-50 rounded-3xl border border-white/10 bg-[#07080d]/95 p-3 backdrop-blur-xl md:hidden"
          >
            {palette.sections.map((s) => (
              <a
                key={s.id}
                href={href(s.id)}
                onClick={() => setMenuOpen(false)}
                className="block rounded-2xl px-4 py-3 text-fg/90 hover:bg-white/5"
              >
                {s.label}
              </a>
            ))}
            {palette.resumeUrl && (
              <a
                href={palette.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMenuOpen(false)}
                className="mt-2 flex items-center justify-center gap-2 rounded-2xl bg-fg px-4 py-3 text-sm font-semibold text-bg"
              >
                <FileText className="size-4" /> Download résumé
              </a>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <CommandPalette open={paletteOpen} onOpenChange={setPalette} data={palette} />
    </>
  );
}
