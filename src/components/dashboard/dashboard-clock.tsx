"use client";

import { useEffect, useState } from "react";

type DashboardClockProps = {
  iso: string;
  timeZone: string;
};

function formatTime(iso: string, timeZone: string) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone,
  }).format(new Date(iso));
}

export function DashboardClock({ iso, timeZone }: DashboardClockProps) {
  const [currentIso, setCurrentIso] = useState(iso);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setCurrentIso(new Date().toISOString());
    }, 60_000);

    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    setCurrentIso(iso);
  }, [iso]);

  return (
    <time dateTime={currentIso} aria-live="polite">
      {formatTime(currentIso, timeZone)}
    </time>
  );
}
