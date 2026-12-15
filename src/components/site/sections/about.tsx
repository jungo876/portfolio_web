import type { Content } from "@/lib/schema";
import { formatDate, formatRange } from "@/lib/utils";

/** Bio, education, experience and skills in one section. Each part follows its switch in Settings. */
export function About({ content }: { content: Content }) {
  const { profile, education, experience, skills, settings } = content;
  const on = settings.sections;
  const [lead, ...more] = profile.bio.split(/\n\s*\n/).filter(Boolean);
  const groups = skills.filter((g) => g.skills.length > 0);
  const entries = [
    ...education.map((e) => ({ id: e.id, title: [e.degree, e.field].filter(Boolean).join(" "), org: e.institution, when: e.start || e.end ? e.current && e.end ? `Graduating ${formatDate(e.end)}` : formatRange(e.start, e.end, e.current) : "", note: [e.grade, e.description].filter(Boolean).join(". "), link: "" })),
    ...experience.map((x) => ({ id: x.id, title: x.role, org: x.company, when: formatRange(x.start, x.end, x.current), note: x.description, link: x.link })),
  ];

  return (
    <section id="about" className="wrap pt-20 pb-24 sm:pt-28">
      <div className="grid gap-x-16 gap-y-14 lg:grid-cols-[1.25fr_1fr]">
        {on.about && lead && (
          <div>
            <h2 className="heading mb-8">About</h2>
            {profile.avatar && <img src={profile.avatar} alt={profile.name} className="mb-8 w-56 rounded-md" />}
            <p className="text-2xl leading-snug font-medium text-pretty">{lead}</p>
            {more.map((t, i) => <p key={i} className="mt-5 max-w-[60ch] text-lg leading-relaxed">{t}</p>)}
          </div>
        )}
        {on.journey && entries.length > 0 && (
          <div id="journey">
            <h2 className="heading mb-8">{experience.length ? "Education and work" : "Education"}</h2>
            <ul className="space-y-8">
              {entries.map((e) => (
                <li key={e.id}>
                  <h3 className="text-2xl font-semibold">{e.link ? <a className="link" href={e.link}>{e.title || e.org}</a> : e.title || e.org}</h3>
                  {e.title && <p className="mt-1 text-lg">{e.org}</p>}
                  {e.when && <p className="text-lg opacity-75">{e.when}</p>}
                  {e.note && <p className="mt-1 max-w-[50ch] text-lg leading-relaxed opacity-75">{e.note}</p>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      {on.skills && groups.length > 0 && (
        <div id="skills" className="mt-20">
          <h2 className="heading mb-6">Skills</h2>
          <dl>
            {groups.map((g) => (
              <div key={g.id} className="grid gap-x-8 gap-y-1 py-3 sm:grid-cols-[12rem_1fr]">
                <dt className="text-lg font-semibold">{g.name}</dt>
                <dd className="max-w-[70ch] text-lg leading-relaxed">{g.skills.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </section>
  );
}
