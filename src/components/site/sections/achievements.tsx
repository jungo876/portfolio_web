import type { Content } from "@/lib/schema";
import { formatDate } from "@/lib/utils";
import { Countdown } from "../countdown";

export function Achievements({ content }: { content: Content }) {
  const by = (s: string) => content.achievements.filter((a) => a.status === s);
  const next = by("upcoming").sort((a, b) => a.date.localeCompare(b.date));
  const done = by("achieved").sort((a, b) => b.date.localeCompare(a.date));
  return (
    <section id="achievements" className="wrap pb-24">
      <h2 className="heading mb-8">Achievements</h2>
      <ul className="grid gap-x-16 gap-y-10 md:grid-cols-2">
        {[...next, ...done].map((a) => (
          <li key={a.id}>
            <h3 className="text-2xl font-semibold">{a.link ? <a className="link" href={a.link} target="_blank" rel="noopener noreferrer">{a.title}</a> : a.title}</h3>
            {a.date && <p className="mt-1 text-lg opacity-75">{a.status === "upcoming" ? "Coming up, " : ""}{formatDate(a.date)}</p>}
            {a.description && <p className="mt-2 max-w-[52ch] text-lg leading-relaxed">{a.description}</p>}
            {a.status === "upcoming" && a.date && <Countdown date={a.date} />}
          </li>
        ))}
      </ul>
    </section>
  );
}
