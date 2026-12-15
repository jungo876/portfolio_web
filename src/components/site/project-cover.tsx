import { cn, hash } from "@/lib/utils";

/**
 * Shows the project image, or a unique generative "circuit" artwork when no image is set.
 * Pure component — works in both server and client trees.
 */
export function ProjectCover({
  title,
  image,
  className,
  large = false,
}: {
  title: string;
  image?: string;
  className?: string;
  large?: boolean;
}) {
  if (image) {
    return (
      <div className={cn("relative overflow-hidden bg-surface", className)}>
        <img
          src={image}
          alt={title}
          loading="lazy"
          className="h-full w-full origin-left object-cover object-left transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-linear-to-t from-bg/70 via-transparent to-transparent" />
      </div>
    );
  }

  const h = hash(title || "project");
  const hue = h % 360;
  const nodes = Array.from({ length: 14 }, (_, i) => {
    const v = hash(`${title}-${i}`);
    return { x: 20 + (v % 360), y: 20 + ((v >> 9) % 160), r: 2 + ((v >> 17) % 3) };
  });
  const id = `g${h}`;
  const word = title.split(/[\s—-]+/)[0] || "Project";

  return (
    <div className={cn("relative overflow-hidden bg-surface", className)}>
      <svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={`hsl(${hue} 70% 14%)`} />
            <stop offset="100%" stopColor={`hsl(${(hue + 60) % 360} 70% 7%)`} />
          </linearGradient>
          <radialGradient id={`${id}-glow`} cx="0.7" cy="0.2" r="0.8">
            <stop offset="0%" stopColor={`hsl(${hue} 90% 60% / 0.45)`} />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <pattern id={`${id}-grid`} width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M20 0H0V20" fill="none" stroke="white" strokeOpacity="0.05" />
          </pattern>
        </defs>
        <rect width="400" height="200" fill={`url(#${id}-bg)`} />
        <rect width="400" height="200" fill={`url(#${id}-grid)`} />
        <rect width="400" height="200" fill={`url(#${id}-glow)`} />
        {nodes.map((n, i) => {
          const next = nodes[(i + 1) % nodes.length];
          return (
            <g key={i}>
              <path
                d={`M${n.x} ${n.y} H${(n.x + next.x) / 2} V${next.y} H${next.x}`}
                fill="none"
                stroke={`hsl(${(hue + i * 12) % 360} 90% 70%)`}
                strokeOpacity="0.28"
              />
              <circle cx={n.x} cy={n.y} r={n.r} fill={`hsl(${hue} 90% 75%)`} fillOpacity="0.8" />
            </g>
          );
        })}
      </svg>
      <div className="absolute inset-0 flex items-end p-5">
        <span
          className={cn(
            "font-display font-bold tracking-tighter text-white/90 mix-blend-overlay transition-transform duration-700 group-hover:-translate-y-1",
            large ? "text-7xl sm:text-8xl" : "text-5xl",
          )}
        >
          {word}
        </span>
      </div>
    </div>
  );
}
