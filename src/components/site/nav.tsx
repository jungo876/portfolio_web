import Link from "next/link";

export function Nav({ name, sections, resumeUrl }: { name: string; sections: { id: string; label: string }[]; resumeUrl: string }) {
  return (
    <header className="site-nav">
      <div className="wrap flex items-baseline justify-between gap-6">
        <Link href="/" prefetch={false} className="font-semibold">{name}</Link>
        <nav aria-label="Main">
          <ul className="flex gap-5 sm:gap-7">
            {sections.map((s) => (
              <li key={s.id}><a href={`/#${s.id}`} className="hover:underline">{s.label}</a></li>
            ))}
            {resumeUrl && <li><a href={resumeUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">Résumé</a></li>}
          </ul>
        </nav>
      </div>
    </header>
  );
}
