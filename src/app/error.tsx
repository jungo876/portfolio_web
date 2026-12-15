"use client";

import Link from "next/link";
import { useEffect } from "react";

/** Shown if a page fails to render. */
export default function ErrorPage({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="site grid min-h-dvh content-center">
      <div className="wrap">
        <h1 className="heading">This page didn&apos;t load</h1>
        <p className="mt-6 flex items-center gap-5 text-xl">
          <button type="button" onClick={retry} className="btn">Try again</button>
          <Link href="/" className="link">Homepage</Link>
        </p>
      </div>
    </main>
  );
}
