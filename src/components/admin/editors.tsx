"use client";

import { useRef } from "react";
import { Download, RotateCcw, Upload } from "lucide-react";
import { toast } from "sonner";
import {
  ACCENTS,
  ACHIEVEMENT_CATEGORIES,
  SOCIAL_PLATFORMS,
  type Accent,
  type Achievement,
  type Content,
  type Education,
  type Experience,
  type Project,
  type SkillGroup,
  type Social,
} from "@/lib/schema";
import { SECTIONS } from "@/lib/site";
import { cn, formatDate, formatRange, newId, slugify } from "@/lib/utils";
import { PLATFORM_LABELS } from "@/components/site/social-icon";
import { Card, Grid, ListEditor, Panel, Select, TagInput, TextArea, TextField, Toggle, UploadField } from "./fields";

type Uploads = "blob" | "local" | "none";
type EditorProps<K extends keyof Content> = { value: Content[K]; onChange: (v: Content[K]) => void; uploads: Uploads };

/* ---------------- Profile ---------------- */
export function ProfileEditor({ value: p, onChange, uploads }: EditorProps<"profile">) {
  const set = <K extends keyof typeof p>(k: K, v: (typeof p)[K]) => onChange({ ...p, [k]: v });
  return (
    <Panel title="Profile" description="Your name, headline and the basics shown in the hero and about sections.">
      <Card className="space-y-4">
        <Grid>
          <TextField label="Full name" value={p.name} onChange={(v) => set("name", v)} placeholder="Ada Lovelace" />
          <TextField label="Location" value={p.location} onChange={(v) => set("location", v)} placeholder="Mumbai, India" />
        </Grid>
        <TagInput
          label="Roles"
          hint="Typed out one by one in the hero"
          value={p.roles}
          onChange={(v) => set("roles", v)}
          placeholder="Full-Stack Developer, ML Engineer…"
        />
        <TextArea label="Tagline" rows={2} value={p.tagline} onChange={(v) => set("tagline", v)} placeholder="One or two sentences about what you do." />
        <TextArea
          label="Bio"
          hint="The first paragraph lights up on scroll. Blank line = new paragraph."
          rows={7}
          value={p.bio}
          onChange={(v) => set("bio", v)}
        />
        <TextField label="Currently working on" value={p.focus} onChange={(v) => set("focus", v)} placeholder="Building an AI study app" />
      </Card>

      <Card className="space-y-4">
        <UploadField label="Profile photo" value={p.avatar} onChange={(v) => set("avatar", v)} uploads={uploads} />
        <UploadField
          label="Résumé (PDF)"
          value={p.resumeUrl}
          onChange={(v) => set("resumeUrl", v)}
          uploads={uploads}
          accept="application/pdf"
          preview="none"
          hint="Recruiters look for this first. Adds a Résumé button to the navbar."
        />
        <TextField label="Email" type="email" value={p.email} onChange={(v) => set("email", v)} placeholder="you@example.com" />
      </Card>

      <Card className="space-y-4">
        <Toggle
          label="Show “available” badge"
          hint="The pulsing green badge at the top of the hero"
          checked={p.available}
          onChange={(v) => set("available", v)}
        />
        {p.available && (
          <TextField
            label="Badge text"
            value={p.availabilityText}
            onChange={(v) => set("availabilityText", v)}
            placeholder="Open to internships"
          />
        )}
      </Card>
    </Panel>
  );
}

/* ---------------- Socials ---------------- */
export function SocialsEditor({ value, onChange }: EditorProps<"socials">) {
  return (
    <Panel title="Social links" description="Shown as icons in the hero, the contact section and the Ctrl+K palette.">
      <ListEditor<Social>
        items={value}
        onChange={onChange}
        addLabel="Add link"
        create={() => ({ id: newId(), platform: "github", url: "" })}
        itemTitle={(s) => PLATFORM_LABELS[s.platform]}
        itemSubtitle={(s) => s.url || "No URL yet"}
        renderItem={(s, patch) => (
          <Grid>
            <Select
              label="Platform"
              value={s.platform}
              options={SOCIAL_PLATFORMS.map((p) => ({ value: p, label: PLATFORM_LABELS[p] }))}
              onChange={(v) => patch({ platform: v })}
            />
            <TextField
              label={s.platform === "email" ? "Email address" : "URL"}
              value={s.url}
              onChange={(v) => patch({ url: v })}
              placeholder={s.platform === "email" ? "you@example.com" : "https://"}
            />
          </Grid>
        )}
      />
    </Panel>
  );
}

/* ---------------- Education ---------------- */
export function EducationEditor({ value, onChange, uploads }: EditorProps<"education">) {
  return (
    <Panel title="Education" description="Your college, school and courses. The one marked “current” is featured in About.">
      <ListEditor<Education>
        items={value}
        onChange={onChange}
        addLabel="Add education"
        create={() => ({
          id: newId(),
          institution: "",
          degree: "",
          field: "",
          start: "",
          end: "",
          current: false,
          grade: "",
          location: "",
          logo: "",
          description: "",
        })}
        itemTitle={(e) => e.institution}
        itemSubtitle={(e) => [e.degree, formatRange(e.start, e.end, e.current)].filter(Boolean).join(" · ")}
        renderItem={(e, patch) => (
          <>
            <Grid>
              <TextField label="College / school" value={e.institution} onChange={(v) => patch({ institution: v })} />
              <TextField label="Location" value={e.location} onChange={(v) => patch({ location: v })} />
              <TextField label="Degree" value={e.degree} onChange={(v) => patch({ degree: v })} placeholder="B.Tech" />
              <TextField label="Field of study" value={e.field} onChange={(v) => patch({ field: v })} placeholder="Computer Science" />
            </Grid>
            <Grid cols={3}>
              <TextField label="Start" type="month" value={e.start} onChange={(v) => patch({ start: v })} />
              {!e.current && <TextField label="End" type="month" value={e.end} onChange={(v) => patch({ end: v })} />}
              <TextField label="Grade / CGPA" value={e.grade} onChange={(v) => patch({ grade: v })} placeholder="CGPA 9.1 / 10" />
            </Grid>
            <Toggle label="I'm currently studying here" checked={e.current} onChange={(v) => patch({ current: v })} />
            <UploadField label="Logo (optional)" value={e.logo} onChange={(v) => patch({ logo: v })} uploads={uploads} />
            <TextArea label="Description" rows={3} value={e.description} onChange={(v) => patch({ description: v })} placeholder="Clubs, coursework, honours…" />
          </>
        )}
      />
    </Panel>
  );
}

/* ---------------- Projects ---------------- */
export function ProjectsEditor({ value, onChange, uploads }: EditorProps<"projects">) {
  return (
    <Panel
      title="Projects"
      description="Featured projects get the full-screen stacking cards; the rest appear in a filterable grid. Use the arrows to reorder."
    >
      <ListEditor<Project>
        items={value}
        onChange={onChange}
        addLabel="Add project"
        create={() => ({
          id: newId(),
          slug: "",
          title: "",
          summary: "",
          description: "",
          image: "",
          tags: [],
          github: "",
          live: "",
          liveLabel: "",
          year: String(new Date().getFullYear()),
          status: "completed",
          featured: false,
          highlights: [],
        })}
        itemTitle={(p) => (p.featured ? `★ ${p.title}` : p.title)}
        itemSubtitle={(p) => [p.year, p.tags.slice(0, 4).join(", ")].filter(Boolean).join(" · ")}
        renderItem={(p, patch) => (
          <>
            <Grid>
              <TextField label="Title" value={p.title} onChange={(v) => patch({ title: v })} placeholder="My awesome app" />
              <TextField
                label="URL slug"
                hint={`/projects/${p.slug || slugify(p.title) || "…"}`}
                value={p.slug}
                onChange={(v) => patch({ slug: slugify(v) })}
                placeholder="auto from title"
              />
            </Grid>
            <TextArea label="Short summary" rows={2} value={p.summary} onChange={(v) => patch({ summary: v })} placeholder="One line shown on the card." />
            <TextArea
              label="Full description"
              hint="Shown on the project page. Blank line = new paragraph."
              rows={6}
              value={p.description}
              onChange={(v) => patch({ description: v })}
            />
            <UploadField label="Cover image" hint="16:9 works best — leave empty for generated art" value={p.image} onChange={(v) => patch({ image: v })} uploads={uploads} />
            <TagInput label="Tech / tags" value={p.tags} onChange={(v) => patch({ tags: v })} placeholder="Next.js, Python…" />
            <TagInput label="Highlights" hint="Bullet points on the project page" value={p.highlights} onChange={(v) => patch({ highlights: v })} placeholder="Reduced load time by 40%" />
            <Grid>
              <TextField label="GitHub URL" type="url" value={p.github} onChange={(v) => patch({ github: v })} placeholder="https://github.com/…" />
              <TextField label="Live demo URL" type="url" value={p.live} onChange={(v) => patch({ live: v })} placeholder="https://…" />
              <TextField label="Demo button text" value={p.liveLabel} onChange={(v) => patch({ liveLabel: v })} placeholder="Live demo" />
            </Grid>
            <Grid>
              <TextField label="Year" value={p.year} onChange={(v) => patch({ year: v })} placeholder="2026" />
              <Select
                label="Status"
                value={p.status}
                options={[
                  { value: "completed", label: "Shipped" },
                  { value: "in-progress", label: "Building" },
                  { value: "planned", label: "Planned" },
                ]}
                onChange={(v) => patch({ status: v })}
              />
            </Grid>
            <Toggle label="Featured" hint="Gets a full-screen stacking card (up to 5)" checked={p.featured} onChange={(v) => patch({ featured: v })} />
          </>
        )}
      />
    </Panel>
  );
}

/* ---------------- Skills ---------------- */
export function SkillsEditor({ value, onChange }: EditorProps<"skills">) {
  return (
    <Panel title="Skills" description="Group your skills. Every skill also scrolls by in the marquee.">
      <ListEditor<SkillGroup>
        items={value}
        onChange={onChange}
        addLabel="Add skill group"
        create={() => ({ id: newId(), name: "", skills: [] })}
        itemTitle={(g) => g.name}
        itemSubtitle={(g) => `${g.skills.length} skills · ${g.skills.slice(0, 5).join(", ")}`}
        renderItem={(g, patch) => (
          <>
            <TextField label="Group name" value={g.name} onChange={(v) => patch({ name: v })} placeholder="Frontend" />
            <TagInput label="Skills" value={g.skills} onChange={(v) => patch({ skills: v })} placeholder="React, Tailwind…" />
          </>
        )}
      />
    </Panel>
  );
}

/* ---------------- Experience ---------------- */
export function ExperienceEditor({ value, onChange }: EditorProps<"experience">) {
  return (
    <Panel title="Experience" description="Internships, jobs, freelance work, clubs and leadership roles.">
      <ListEditor<Experience>
        items={value}
        onChange={onChange}
        addLabel="Add experience"
        empty="No experience yet. Internships, club roles and freelance work all count!"
        create={() => ({
          id: newId(),
          role: "",
          company: "",
          type: "Internship",
          start: "",
          end: "",
          current: false,
          location: "",
          description: "",
          link: "",
        })}
        itemTitle={(x) => [x.role, x.company].filter(Boolean).join(" @ ")}
        itemSubtitle={(x) => [x.type, formatRange(x.start, x.end, x.current)].filter(Boolean).join(" · ")}
        renderItem={(x, patch) => (
          <>
            <Grid>
              <TextField label="Role" value={x.role} onChange={(v) => patch({ role: v })} placeholder="SDE Intern" />
              <TextField label="Company / organisation" value={x.company} onChange={(v) => patch({ company: v })} />
              <TextField label="Type" value={x.type} onChange={(v) => patch({ type: v })} placeholder="Internship, Freelance…" />
              <TextField label="Location" value={x.location} onChange={(v) => patch({ location: v })} placeholder="Remote" />
              <TextField label="Start" type="month" value={x.start} onChange={(v) => patch({ start: v })} />
              {!x.current && <TextField label="End" type="month" value={x.end} onChange={(v) => patch({ end: v })} />}
            </Grid>
            <Toggle label="I currently work here" checked={x.current} onChange={(v) => patch({ current: v })} />
            <TextArea label="What did you do?" rows={4} value={x.description} onChange={(v) => patch({ description: v })} />
            <TextField label="Link (optional)" type="url" value={x.link} onChange={(v) => patch({ link: v })} placeholder="Certificate or company URL" />
          </>
        )}
      />
    </Panel>
  );
}

/* ---------------- Achievements ---------------- */
export function AchievementsEditor({ value, onChange }: EditorProps<"achievements">) {
  return (
    <Panel
      title="Achievements"
      description="Mark future goals as “Upcoming” to show a live countdown. Flip them to “Achieved” once you've done it."
    >
      <ListEditor<Achievement>
        items={value}
        onChange={onChange}
        addLabel="Add achievement"
        create={() => ({
          id: newId(),
          title: "",
          description: "",
          date: "",
          status: "upcoming",
          category: "hackathon",
          link: "",
        })}
        itemTitle={(a) => `${a.status === "upcoming" ? "⏳" : "🏆"} ${a.title}`}
        itemSubtitle={(a) => [a.category, formatDate(a.date)].filter(Boolean).join(" · ")}
        renderItem={(a, patch) => (
          <>
            <TextField label="Title" value={a.title} onChange={(v) => patch({ title: v })} placeholder="Won XYZ Hackathon" />
            <TextArea label="Description" rows={3} value={a.description} onChange={(v) => patch({ description: v })} />
            <Grid cols={3}>
              <Select
                label="Status"
                value={a.status}
                options={[
                  { value: "upcoming", label: "⏳ Upcoming" },
                  { value: "achieved", label: "🏆 Achieved" },
                ]}
                onChange={(v) => patch({ status: v })}
              />
              <Select
                label="Category"
                value={a.category}
                options={ACHIEVEMENT_CATEGORIES.map((c) => ({ value: c, label: c[0].toUpperCase() + c.slice(1) }))}
                onChange={(v) => patch({ category: v })}
              />
              <TextField label="Date" type="date" value={a.date} onChange={(v) => patch({ date: v })} />
            </Grid>
            <TextField label="Link (optional)" type="url" value={a.link} onChange={(v) => patch({ link: v })} placeholder="Certificate / post URL" />
          </>
        )}
      />
    </Panel>
  );
}

/* ---------------- Settings ---------------- */
const ACCENT_SWATCH: Record<Accent, string> = {
  violet: "from-[#8b5cf6] to-[#22d3ee]",
  cyan: "from-[#22d3ee] to-[#3b82f6]",
  emerald: "from-[#10b981] to-[#a3e635]",
  rose: "from-[#f43f5e] to-[#fb923c]",
  amber: "from-[#f59e0b] to-[#ef4444]",
};

export function SettingsEditor({
  value: s,
  onChange,
  content,
  onImport,
  onReset,
}: {
  value: Content["settings"];
  onChange: (v: Content["settings"]) => void;
  content: Content;
  onImport: (data: unknown) => void;
  onReset: () => void;
}) {
  const file = useRef<HTMLInputElement>(null);

  function exportJson() {
    const blob = new Blob([JSON.stringify(content, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <Panel title="Settings" description="Theme, SEO and which sections appear on the site.">
      <Card className="space-y-4">
        <p className="text-sm font-medium">Accent colour</p>
        <div className="flex flex-wrap gap-3">
          {ACCENTS.map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => onChange({ ...s, accent: a })}
              className={cn(
                "flex items-center gap-2 rounded-xl border px-3 py-2 text-sm capitalize transition",
                s.accent === a ? "border-white/40 bg-white/5" : "border-line hover:border-white/20",
              )}
            >
              <span className={cn("size-5 rounded-full bg-linear-to-br", ACCENT_SWATCH[a])} />
              {a}
            </button>
          ))}
        </div>
      </Card>

      <Card className="space-y-4">
        <p className="text-sm font-medium">SEO (Google & link previews)</p>
        <TextField label="Site title" hint="Defaults to “Name — Role”" value={s.siteTitle} onChange={(v) => onChange({ ...s, siteTitle: v })} />
        <TextArea
          label="Site description"
          hint="Defaults to your tagline"
          rows={2}
          value={s.siteDescription}
          onChange={(v) => onChange({ ...s, siteDescription: v })}
        />
      </Card>

      <Card className="space-y-3">
        <p className="text-sm font-medium">Sections</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {SECTIONS.map((sec) => (
            <Toggle
              key={sec.id}
              label={sec.label}
              checked={s.sections[sec.id]}
              onChange={(v) => onChange({ ...s, sections: { ...s.sections, [sec.id]: v } })}
            />
          ))}
        </div>
      </Card>

      <Card className="space-y-4">
        <p className="text-sm font-medium">Backup</p>
        <p className="text-sm text-muted">
          Download everything as JSON, or import a backup (for example to move content you edited locally to your live site).
        </p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={exportJson} className="inline-flex items-center gap-2 rounded-xl border border-line px-4 py-2 text-sm hover:border-white/20">
            <Download className="size-4" /> Export JSON
          </button>
          <input
            ref={file}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              try {
                onImport(JSON.parse(await f.text()));
              } catch {
                toast.error("That file isn't valid JSON.");
              } finally {
                e.target.value = "";
              }
            }}
          />
          <button type="button" onClick={() => file.current?.click()} className="inline-flex items-center gap-2 rounded-xl border border-line px-4 py-2 text-sm hover:border-white/20">
            <Upload className="size-4" /> Import JSON
          </button>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-500/30 px-4 py-2 text-sm text-rose-300 hover:bg-rose-500/10"
          >
            <RotateCcw className="size-4" /> Reset to demo content
          </button>
        </div>
      </Card>
    </Panel>
  );
}
