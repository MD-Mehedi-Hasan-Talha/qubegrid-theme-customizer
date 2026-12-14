"use client";

import { useEffect, useState } from "react";

const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

export function formatRelativeTime(timestamp: number, now: number): string {
  // A timestamp ahead of a stale `now` (e.g. a save just made) reads as "just now".
  const seconds = Math.min(0, Math.round((timestamp - now) / 1000));
  if (Math.abs(seconds) < 45) return "just now";
  const minutes = Math.round(seconds / 60);
  if (Math.abs(minutes) < 60) return rtf.format(minutes, "minute");
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return rtf.format(hours, "hour");
  return rtf.format(Math.round(hours / 24), "day");
}

/**
 * "just now", "2 minutes ago", … refreshed every 30 seconds.
 */
export function useRelativeTime(timestamp: number | null): string | null {
  // No clock read during render (it would be frozen at prerender time); before the
  // first tick the label is computed against the timestamp itself ("just now").
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    if (timestamp === null) return;
    const tick = () => setNow(Date.now());
    const first = window.setTimeout(tick, 0);
    const timer = window.setInterval(tick, 30_000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, [timestamp]);

  return timestamp === null
    ? null
    : formatRelativeTime(timestamp, now ?? timestamp);
}
