"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Copy, FileText, FolderGit2, Hash, Lock, Search } from "lucide-react";
import type { SocialPlatform } from "@/lib/schema";
import { scrollToId } from "@/lib/scroll";
import { cn } from "@/lib/utils";
import { PLATFORM_LABELS, SocialIcon, socialHref } from "./social-icon";

export type PaletteData = {
  sections: { id: string; label: string }[];
  projects: { slug: string; title: string; summary: string }[];
  socials: { platform: SocialPlatform; url: string }[];
  email: string;
  resumeUrl: string;
};

type Item = {
  id: string;
  group: string;
  label: string;
  hint?: string;
  icon: React.ReactNode;
  run: () => void;
};

export function CommandPalette({
  open,
  onOpenChange,
  data,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  data: PaletteData;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const items = useMemo<Item[]>(() => {
    const close = () => onOpenChange(false);
    const go = (hash: string) => () => {
      close();
      if (window.location.pathname === "/") {
        scrollToId(hash);
        history.replaceState(null, "", `#${hash}`);
      } else {
        router.push(`/#${hash}`);
      }
    };
    const list: Item[] = data.sections.map((s) => ({
      id: `s-${s.id}`,
      group: "Navigate",
      label: s.label,
      icon: <Hash className="size-4" />,
      run: go(s.id),
    }));
    for (const p of data.projects) {
      list.push({
        id: `p-${p.slug}`,
        group: "Projects",
        label: p.title,
        hint: p.summary,
        icon: <FolderGit2 className="size-4" />,
        run: () => {
          close();
          router.push(`/projects/${p.slug}`);
        },
      });
    }
    if (data.email) {
      list.push({
        id: "copy-email",
        group: "Actions",
        label: "Copy email address",
        hint: data.email,
        icon: <Copy className="size-4" />,
        run: () => {
          navigator.clipboard?.writeText(data.email);
          close();
        },
      });
    }
    if (data.resumeUrl) {
      list.push({
        id: "resume",
        group: "Actions",
        label: "Open résumé",
        icon: <FileText className="size-4" />,
        run: () => {
          window.open(data.resumeUrl, "_blank", "noopener");
          close();
        },
      });
    }
    for (const s of data.socials) {
      list.push({
        id: `so-${s.platform}-${s.url}`,
        group: "Socials",
        label: PLATFORM_LABELS[s.platform],
        hint: s.url.replace(/^https?:\/\/(www\.)?/, ""),
        icon: <SocialIcon platform={s.platform} className="size-4" />,
        run: () => {
          window.open(socialHref(s.platform, s.url), "_blank", "noopener");
          close();
        },
      });
    }
    list.push({
      id: "admin",
      group: "Actions",
      label: "Admin panel",
      icon: <Lock className="size-4" />,
      run: () => {
        close();
        router.push("/admin");
      },
    });
    return list;
  }, [data, onOpenChange, router]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((i) => `${i.label} ${i.hint ?? ""} ${i.group}`.toLowerCase().includes(q));
  }, [items, query]);

  // Reset when opened
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => inputRef.current?.focus(), 30);
    return () => clearTimeout(t);
  }, [open]);

  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      filtered[active]?.run();
    } else if (e.key === "Escape") {
      onOpenChange(false);
    }
  }

  return (
    <AnimatePresence
      onExitComplete={() => {
        setQuery("");
        setActive(0);
      }}
    >
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-start justify-center bg-black/60 p-4 pt-[14vh] backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => e.target === e.currentTarget && onOpenChange(false)}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ duration: 0.18 }}
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-[#0b0d14]/95 shadow-2xl shadow-black/60"
            onKeyDown={onKeyDown}
          >
            <div className="flex items-center gap-3 border-b border-line px-4">
              <Search className="size-4 text-muted" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActive(0);
                }}
                placeholder="Search projects, sections, links…"
                className="h-14 flex-1 bg-transparent text-sm text-fg outline-none placeholder:text-muted"
              />
              <kbd className="rounded-md border border-line px-1.5 py-0.5 font-mono text-[10px] text-muted">ESC</kbd>
            </div>
            <div ref={listRef} data-lenis-prevent className="max-h-[50vh] overflow-y-auto overscroll-contain p-2">
              {filtered.length === 0 && <p className="px-3 py-8 text-center text-sm text-muted">No results.</p>}
              {filtered.map((item, i) => {
                const header = i === 0 || filtered[i - 1].group !== item.group;
                return (
                  <div key={item.id}>
                    {header && (
                      <p className="px-3 pb-1 pt-3 font-mono text-[10px] uppercase tracking-widest text-muted">
                        {item.group}
                      </p>
                    )}
                    <button
                      type="button"
                      data-index={i}
                      onMouseMove={() => setActive(i)}
                      onClick={item.run}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors",
                        i === active ? "bg-accent/15 text-fg" : "text-fg/80",
                      )}
                    >
                      <span className={cn("text-muted", i === active && "text-accent")}>{item.icon}</span>
                      <span className="flex-1 truncate">
                        {item.label}
                        {item.hint && <span className="ml-2 text-xs text-muted">{item.hint}</span>}
                      </span>
                      {i === active && <ArrowUpRight className="size-4 text-accent" />}
                    </button>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
