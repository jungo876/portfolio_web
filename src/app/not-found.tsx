import Link from "next/link";

export default function NotFound() {
  return (
    <main className="relative grid min-h-dvh place-items-center overflow-hidden px-6 text-center">
      <div aria-hidden className="absolute inset-0 bg-grid" />
      <div aria-hidden className="absolute top-1/3 left-1/2 h-72 w-[600px] -translate-x-1/2 rounded-full bg-accent/20 blur-[120px]" />
      <div className="relative">
        <p className="font-mono text-sm text-accent">error 404</p>
        <h1 className="mt-4 font-display text-[28vw] leading-none font-bold tracking-tighter text-gradient sm:text-[12rem]">404</h1>
        <p className="mt-2 text-muted">This page wandered off into the void.</p>
        <Link
          href="/"
          className="mt-8 inline-flex rounded-full bg-fg px-6 py-3 text-sm font-semibold text-bg transition hover:shadow-[0_0_40px_-6px_rgb(var(--accent))]"
        >
          Take me home
        </Link>
      </div>
    </main>
  );
}
