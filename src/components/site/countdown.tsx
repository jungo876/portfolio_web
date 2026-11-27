"use client";

import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  const id = setInterval(onChange, 1000);
  return () => clearInterval(id);
}
const nowSeconds = () => Math.floor(Date.now() / 1000);
const serverSnapshot = () => null;

/** Live countdown to a YYYY-MM-DD date. Renders placeholders on the server. */
export function Countdown({ date }: { date: string }) {
  const now = useSyncExternalStore(subscribe, nowSeconds, serverSnapshot);
  const target = Math.floor(new Date(`${date}T00:00:00`).getTime() / 1000);

  if (!date || Number.isNaN(target)) return null;

  const diff = now === null ? null : Math.max(0, target - now);
  const parts =
    diff === null
      ? [null, null, null, null]
      : [Math.floor(diff / 86400), Math.floor((diff % 86400) / 3600), Math.floor((diff % 3600) / 60), diff % 60];
  const labels = ["days", "hrs", "min", "sec"];

  if (diff === 0) {
    return <p className="font-mono text-sm text-accent">It&apos;s happening — stay tuned!</p>;
  }

  return (
    <div className="grid grid-cols-4 gap-2" aria-label="Countdown">
      {parts.map((v, i) => (
        <div key={labels[i]} className="rounded-xl border border-line bg-white/3 px-2 py-2 text-center">
          <div className="font-mono text-xl font-semibold tabular-nums text-fg">
            {v === null ? "--" : String(v).padStart(2, "0")}
          </div>
          <div className="font-mono text-[10px] uppercase tracking-widest text-muted">{labels[i]}</div>
        </div>
      ))}
    </div>
  );
}
