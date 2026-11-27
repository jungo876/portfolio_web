import Link from "next/link";
import { Lock } from "lucide-react";

export function Footer({ name }: { name: string }) {
  return (
    <footer className="relative border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-10 text-sm text-muted sm:flex-row">
        <p>
          © {name}. Designed &amp; built with <span className="text-fg/80">Next.js</span>,{" "}
          <span className="text-fg/80">TypeScript</span> &amp; <span className="text-fg/80">Tailwind</span>.
        </p>
        <div className="flex items-center gap-4">
          <span className="hidden font-mono text-xs sm:inline">
            Press <kbd className="rounded border border-line px-1.5 py-0.5">Ctrl</kbd> +{" "}
            <kbd className="rounded border border-line px-1.5 py-0.5">K</kbd>
          </span>
          <Link href="/admin" aria-label="Admin" className="transition hover:text-fg">
            <Lock className="size-4" />
          </Link>
        </div>
      </div>
    </footer>
  );
}
