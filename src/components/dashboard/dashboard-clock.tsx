"use client";

import { useEffect, useState } from "react";

type DashboardClockProps = {
  iso: string;
  timeZone: string;
};

type ClockState = {
  propIso: string;
  currentIso: string;
};

function formatTime(iso: string, timeZone: string) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone,
  }).format(new Date(iso));
}

export function DashboardClock({ iso, timeZone }: DashboardClockProps) {
  const [clockState, setClockState] = useState<ClockState>({ propIso: iso, currentIso: iso });

  if (clockState.propIso !== iso) {
    setClockState({ propIso: iso, currentIso: iso });
  }

  useEffect(() => {
    const interval = window.setInterval(() => {
      setClockState((state) => ({ ...state, currentIso: new Date().toISOString() }));
    }, 60_000);

    return () => window.clearInterval(interval);
  }, []);

  return (
    <time dateTime={clockState.currentIso} aria-live="polite">
      {formatTime(clockState.currentIso, timeZone)}
    </time>
  );
}
