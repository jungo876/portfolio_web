"use client";

/**
 * A script that runs during the initial HTML parse (before first paint).
 * In the browser React renders it as inert text/plain, so client-side
 * navigations neither execute it nor trigger React's script-tag warning.
 */
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
