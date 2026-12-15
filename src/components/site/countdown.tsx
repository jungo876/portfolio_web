"use client";

import { useSyncExternalStore } from "react";

const subscribe = (cb: () => void) => {
  const id = setInterval(cb, 60_000);
  return () => clearInterval(id);
};
const today = () => Math.floor(Date.now() / 86_400_000);

/** "36 days to go". Blank on the server, where today's date isn't known. */
export function Countdown({ date }: { date: string }) {
  const now = useSyncExternalStore(subscribe, today, () => null);
  const target = Math.floor(Date.parse(`${date}T00:00:00Z`) / 86_400_000);
  if (now === null || Number.isNaN(target)) return null;
  const days = target - now;
  return <p className="mt-2 text-lg font-semibold">{days > 1 ? `${days} days to go` : days === 1 ? "Tomorrow" : days === 0 ? "Today" : "Result coming soon"}</p>;
}
