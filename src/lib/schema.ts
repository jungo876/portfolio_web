import { z } from "zod";

const str = (max = 300) => z.string().trim().max(max).default("");

/**
 * Link fields: keep http(s), mailto, site-relative paths and plain emails;
 * drop any other scheme (e.g. javascript:) and add https:// to bare domains.
 */
export function normalizeUrl(value: string) {
  const v = value.trim();
  if (!v) return "";
  if (/^(https?:\/\/|mailto:)/i.test(v)) return v;
  if (v.startsWith("/") && !v.startsWith("//")) return v;
  if (/^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/.test(v)) return v;
  if (/^[a-z][a-z0-9+.-]*:/i.test(v)) return "";
  return `https://${v.replace(/^\/+/, "")}`;
}
const url = (max = 1000) => z.string().trim().max(max).transform(normalizeUrl).default("");
const id = z.string().min(1).max(64);

export const SOCIAL_PLATFORMS = [
  "github",
  "linkedin",
  "x",
  "instagram",
  "youtube",
  "leetcode",
  "codeforces",
  "kaggle",
  "medium",
  "dribbble",
  "website",
  "email",
] as const;

export const ACCENTS = ["violet", "cyan", "emerald", "rose", "amber"] as const;

export const ACHIEVEMENT_CATEGORIES = [
  "hackathon",
  "competition",
  "certification",
  "award",
  "publication",
  "scholarship",
  "milestone",
  "other",
] as const;

export const SocialSchema = z.object({
  id,
  platform: z.enum(SOCIAL_PLATFORMS),
  url: url(500),
});

export const ProfileSchema = z.object({
  name: str(80),
  roles: z.array(z.string().trim().max(80)).max(10).default([]),
  tagline: str(240),
  bio: str(3000),
  avatar: url(1000),
  location: str(120),
  email: str(200),
  resumeUrl: url(1000),
  focus: str(200),
  available: z.boolean().default(true),
  availabilityText: str(80),
});

export const EducationSchema = z.object({
  id,
  institution: str(160),
  degree: str(160),
  field: str(160),
  start: str(20),
  end: str(20),
  current: z.boolean().default(false),
  grade: str(60),
  location: str(120),
  logo: url(1000),
  description: str(1500),
});

export const ProjectSchema = z.object({
  id,
  slug: str(100),
  title: str(120),
  summary: str(300),
  description: str(8000),
  image: url(1000),
  tags: z.array(z.string().trim().max(40)).max(20).default([]),
  github: url(500),
  live: url(500),
  /** Button text for `live`, e.g. "Watch demo" when it opens a recording. Empty means "Live demo". */
  liveLabel: str(24),
  year: str(10),
  status: z.enum(["completed", "in-progress", "planned"]).default("completed"),
  featured: z.boolean().default(false),
  highlights: z.array(z.string().trim().max(200)).max(12).default([]),
});

export const SkillGroupSchema = z.object({
  id,
  name: str(60),
  skills: z.array(z.string().trim().max(40)).max(60).default([]),
});

export const ExperienceSchema = z.object({
  id,
  role: str(120),
  company: str(120),
  type: str(60),
  start: str(20),
  end: str(20),
  current: z.boolean().default(false),
  location: str(120),
  description: str(2000),
  link: url(500),
});

export const AchievementSchema = z.object({
  id,
  title: str(160),
  description: str(1000),
  date: str(20),
  status: z.enum(["upcoming", "achieved"]).default("achieved"),
  category: z.enum(ACHIEVEMENT_CATEGORIES).default("other"),
  link: url(500),
});

export const SettingsSchema = z.object({
  siteTitle: str(120),
  siteDescription: str(300),
  accent: z.enum(ACCENTS).default("violet"),
  sections: z
    .object({
      about: z.boolean().default(true),
      skills: z.boolean().default(true),
      projects: z.boolean().default(true),
      journey: z.boolean().default(true),
      achievements: z.boolean().default(true),
      contact: z.boolean().default(true),
    })
    .default({
      about: true,
      skills: true,
      projects: true,
      journey: true,
      achievements: true,
      contact: true,
    }),
});

export const ContentSchema = z.object({
  version: z.literal(1).default(1),
  updatedAt: z.string().default(""),
  profile: ProfileSchema,
  socials: z.array(SocialSchema).max(20).default([]),
  education: z.array(EducationSchema).max(20).default([]),
  projects: z.array(ProjectSchema).max(100).default([]),
  skills: z.array(SkillGroupSchema).max(20).default([]),
  experience: z.array(ExperienceSchema).max(30).default([]),
  achievements: z.array(AchievementSchema).max(100).default([]),
  settings: SettingsSchema,
});

export type Content = z.infer<typeof ContentSchema>;
export type Profile = z.infer<typeof ProfileSchema>;
export type Social = z.infer<typeof SocialSchema>;
export type Education = z.infer<typeof EducationSchema>;
export type Project = z.infer<typeof ProjectSchema>;
export type SkillGroup = z.infer<typeof SkillGroupSchema>;
export type Experience = z.infer<typeof ExperienceSchema>;
export type Achievement = z.infer<typeof AchievementSchema>;
export type Settings = z.infer<typeof SettingsSchema>;
export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number];
export type Accent = (typeof ACCENTS)[number];
export type AchievementCategory = (typeof ACHIEVEMENT_CATEGORIES)[number];
