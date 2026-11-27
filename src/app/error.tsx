"use client";

import Link from "next/link";
import { useEffect } from "react";

/** Friendly fallback if anything on a page fails to render. */
export default function ErrorPage({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="relative grid min-h-dvh place-items-center overflow-hidden px-6 text-center">
      <div aria-hidden className="absolute inset-0 bg-grid" />
      <div className="relative">
        <p className="font-mono text-sm text-accent">something broke</p>
        <h1 className="mt-4 font-display text-5xl font-bold tracking-tight sm:text-6xl">Well, that wasn&apos;t supposed to happen.</h1>
        <p className="mt-4 text-muted">Try again, or head back home.</p>
        <div className="mt-8 flex justify-center gap-3">
          <button
            type="button"
            onClick={retry}
            className="rounded-full bg-fg px-6 py-3 text-sm font-semibold text-bg transition hover:opacity-90"
          >
            Try again
          </button>
          <Link href="/" className="rounded-full border border-line px-6 py-3 text-sm transition hover:border-white/20">
            Home
          </Link>
        </div>
      </div>
    </main>
  );
}
