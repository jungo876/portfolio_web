import type { Content } from "./schema";
import { SECTIONS, type SectionId } from "./site";

/** Sections that are switched on in Settings AND have something to show. */
export function visibleSections(c: Content) {
  const hasData: Record<SectionId, boolean> = {
    about: Boolean(c.profile.bio || c.education.length),
    skills: c.skills.some((g) => g.skills.length > 0),
    projects: c.projects.length > 0,
    journey: c.education.length + c.experience.length > 0,
    achievements: c.achievements.length > 0,
    contact: true,
  };
  return SECTIONS.filter((s) => c.settings.sections[s.id] && hasData[s.id]);
}
