import type { Content } from "@/lib/schema";
import { cn } from "@/lib/utils";
import { PLATFORM_LABELS, socialHref } from "./social-icon";

/** Email, résumé and profiles as plain underlined links. */
export function ContactLinks({ content, className }: { content: Content; className?: string }) {
  const { profile, socials } = content;
  return (
    <ul className={cn("flex flex-wrap gap-x-5 gap-y-1", className)}>
      {profile.email && (
        <li>
          <a className="link" href={`mailto:${profile.email}`}>Email</a>
        </li>
      )}
      {profile.resumeUrl && (
        <li>
          <a className="link" href={profile.resumeUrl} target="_blank" rel="noopener noreferrer">Résumé</a>
        </li>
      )}
      {socials.filter((s) => s.url).map((s) => (
        <li key={s.id}>
          <a className="link" href={socialHref(s.platform, s.url)} target="_blank" rel="noopener noreferrer">{PLATFORM_LABELS[s.platform]}</a>
        </li>
      ))}
    </ul>
  );
}
