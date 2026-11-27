import { SplitText } from "./motion";
import { Reveal } from "./reveal";

export function SectionHeading({
  index,
  label,
  title,
  description,
}: {
  index: string;
  label: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-14 max-w-3xl">
      <Reveal x={-20} y={0}>
        <p className="mb-5 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.25em] text-accent">
          <span className="text-muted">{index}</span>
          <span className="h-px w-10 bg-linear-to-r from-accent to-transparent" />
          {label}
        </p>
      </Reveal>
      <h2 className="font-display text-5xl font-semibold tracking-tight text-balance sm:text-6xl lg:text-7xl">
        <SplitText text={title} />
      </h2>
      {description && (
        <Reveal delay={0.25}>
          <p className="mt-5 max-w-xl text-lg text-pretty text-muted">{description}</p>
        </Reveal>
      )}
    </div>
  );
}
