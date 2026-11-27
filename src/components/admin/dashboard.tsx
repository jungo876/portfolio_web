"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import {
  Briefcase,
  Database,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  HardDrive,
  Layers,
  Link2,
  LoaderCircle,
  LogOut,
  Save,
  Settings,
  Trophy,
  TriangleAlert,
  User,
} from "lucide-react";
import { Toaster, toast } from "sonner";
import { logout, resetToDemo, saveContent } from "@/app/admin/actions";
import type { Content } from "@/lib/schema";
import { cn } from "@/lib/utils";
import {
  AchievementsEditor,
  EducationEditor,
  ExperienceEditor,
  ProfileEditor,
  ProjectsEditor,
  SettingsEditor,
  SkillsEditor,
  SocialsEditor,
} from "./editors";

type Tab = "profile" | "socials" | "education" | "projects" | "skills" | "experience" | "achievements" | "settings";

const TABS: { id: Tab; label: string; icon: typeof User; count?: (c: Content) => number }[] = [
  { id: "profile", label: "Profile", icon: User },
  { id: "projects", label: "Projects", icon: FolderGit2, count: (c) => c.projects.length },
  { id: "education", label: "Education", icon: GraduationCap, count: (c) => c.education.length },
  { id: "achievements", label: "Achievements", icon: Trophy, count: (c) => c.achievements.length },
  { id: "experience", label: "Experience", icon: Briefcase, count: (c) => c.experience.length },
  { id: "skills", label: "Skills", icon: Layers, count: (c) => c.skills.length },
  { id: "socials", label: "Social links", icon: Link2, count: (c) => c.socials.length },
  { id: "settings", label: "Settings", icon: Settings },
];

const STORAGE_INFO = {
  redis: { label: "Live database", icon: Database, cls: "text-emerald-300 border-emerald-400/25 bg-emerald-400/10" },
  local: { label: "Local file", icon: HardDrive, cls: "text-sky-300 border-sky-400/25 bg-sky-400/10" },
  readonly: { label: "No database", icon: TriangleAlert, cls: "text-amber-300 border-amber-400/25 bg-amber-400/10" },
} as const;

export function Dashboard({
  initial,
  storage,
  uploads,
}: {
  initial: Content;
  storage: "redis" | "local" | "readonly";
  uploads: "blob" | "local" | "none";
}) {
  const [content, setContent] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [tab, setTab] = useState<Tab>("profile");
  const [pending, startTransition] = useTransition();

  const dirty = useMemo(() => JSON.stringify(content) !== JSON.stringify(saved), [content, saved]);

  const set = useCallback(<K extends keyof Content>(key: K, value: Content[K]) => {
    setContent((c) => ({ ...c, [key]: value }));
  }, []);

  const save = useCallback(() => {
    startTransition(async () => {
      const res = await saveContent(content);
      if (res.ok) {
        setContent(res.content);
        setSaved(res.content);
        toast.success("Saved! Your site is updated.");
      } else {
        toast.error(res.error, { duration: 8000 });
      }
    });
  }, [content]);

  // Ctrl/⌘ + S to save
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (!pending) save();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [save, pending]);

  // Warn before leaving with unsaved changes
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  const info = STORAGE_INFO[storage];

  return (
    <div className="min-h-dvh">
      <Toaster theme="dark" position="bottom-right" richColors closeButton />

      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b border-line bg-[#06070b]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
          <span className="grid size-8 place-items-center rounded-lg bg-linear-to-br from-accent to-accent-2 font-mono text-[11px] font-bold text-black">
            {"</>"}
          </span>
          <div className="hidden sm:block">
            <p className="text-sm leading-tight font-semibold">Portfolio admin</p>
            <p className="text-xs leading-tight text-muted">{content.profile.name}</p>
          </div>
          <span className={cn("ml-2 hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs md:inline-flex", info.cls)}>
            <info.icon className="size-3.5" /> {info.label}
          </span>

          <div className="ml-auto flex items-center gap-2">
            {dirty && <span className="hidden text-xs text-amber-300 sm:inline">● Unsaved changes</span>}
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl border border-line px-3 py-2 text-sm text-fg/80 hover:border-white/20 hover:text-fg"
            >
              <ExternalLink className="size-4" /> <span className="hidden sm:inline">View site</span>
            </Link>
            <button
              type="button"
              onClick={save}
              disabled={pending || !dirty}
              className="inline-flex items-center gap-2 rounded-xl bg-fg px-4 py-2 text-sm font-semibold text-bg transition hover:opacity-90 disabled:opacity-40"
            >
              {pending ? <LoaderCircle className="size-4 animate-spin" /> : <Save className="size-4" />}
              Save
              <kbd className="hidden rounded bg-black/10 px-1 font-mono text-[10px] lg:inline">Ctrl S</kbd>
            </button>
            <form action={logout}>
              <button
                type="submit"
                title="Log out"
                className="grid size-9 place-items-center rounded-xl border border-line text-muted hover:border-white/20 hover:text-fg"
              >
                <LogOut className="size-4" />
              </button>
            </form>
          </div>
        </div>
      </header>

      {storage === "readonly" && (
        <div className="mx-auto mt-4 max-w-7xl px-4 sm:px-6">
          <div className="flex gap-3 rounded-2xl border border-amber-400/25 bg-amber-400/10 p-4 text-sm text-amber-100">
            <TriangleAlert className="mt-0.5 size-5 shrink-0 text-amber-300" />
            <div>
              <p className="font-semibold">Saving is disabled: no database is connected.</p>
              <p className="mt-1 text-amber-100/80">
                In Vercel, open your project → <b>Storage</b> → <b>Create Database</b> → choose <b>Upstash for Redis</b> (free) →
                connect it to this project, then redeploy. Your edits will then save instantly.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[220px_1fr]">
        {/* Sidebar */}
        <nav className="flex gap-1 overflow-x-auto pb-2 lg:sticky lg:top-24 lg:flex-col lg:self-start lg:overflow-visible">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cn(
                "flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
                tab === t.id ? "bg-white/7 text-fg" : "text-muted hover:bg-white/3 hover:text-fg",
              )}
            >
              <t.icon className={cn("size-4", tab === t.id && "text-accent")} />
              {t.label}
              {t.count && (
                <span className="ml-auto rounded-md bg-white/5 px-1.5 font-mono text-[10px] text-muted">{t.count(content)}</span>
              )}
            </button>
          ))}
          {content.updatedAt && (
            <p className="mt-4 hidden px-3 text-xs text-muted lg:block">
              Last saved
              <br />
              {content.updatedAt.slice(0, 16).replace("T", " ")} UTC
            </p>
          )}
        </nav>

        {/* Editor */}
        <main className="min-w-0 pb-24">
          {tab === "profile" && <ProfileEditor value={content.profile} onChange={(v) => set("profile", v)} uploads={uploads} />}
          {tab === "socials" && <SocialsEditor value={content.socials} onChange={(v) => set("socials", v)} uploads={uploads} />}
          {tab === "education" && <EducationEditor value={content.education} onChange={(v) => set("education", v)} uploads={uploads} />}
          {tab === "projects" && <ProjectsEditor value={content.projects} onChange={(v) => set("projects", v)} uploads={uploads} />}
          {tab === "skills" && <SkillsEditor value={content.skills} onChange={(v) => set("skills", v)} uploads={uploads} />}
          {tab === "experience" && <ExperienceEditor value={content.experience} onChange={(v) => set("experience", v)} uploads={uploads} />}
          {tab === "achievements" && (
            <AchievementsEditor value={content.achievements} onChange={(v) => set("achievements", v)} uploads={uploads} />
          )}
          {tab === "settings" && (
            <SettingsEditor
              value={content.settings}
              onChange={(v) => set("settings", v)}
              content={content}
              onImport={(data) => {
                if (!data || typeof data !== "object" || !("profile" in data)) {
                  toast.error("That doesn't look like a portfolio backup.");
                  return;
                }
                if (!confirm("Replace everything in the editor with this backup? (Nothing is saved until you press Save.)")) return;
                setContent(data as Content);
                toast.success("Backup loaded. Review it, then press Save.");
              }}
              onReset={() => {
                if (!confirm("Reset ALL content to the demo data? This overwrites your saved portfolio.")) return;
                startTransition(async () => {
                  const res = await resetToDemo();
                  if (res.ok) {
                    setContent(res.content);
                    setSaved(res.content);
                    toast.success("Reset to demo content.");
                  } else toast.error(res.error);
                });
              }}
            />
          )}
        </main>
      </div>

      {/* Floating save reminder (mobile) */}
      {dirty && (
        <button
          type="button"
          onClick={save}
          disabled={pending}
          className="fixed right-4 bottom-4 z-40 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-black shadow-lg shadow-accent/30 sm:hidden"
        >
          {pending ? <LoaderCircle className="size-4 animate-spin" /> : <Save className="size-4" />} Save changes
        </button>
      )}
    </div>
  );
}
