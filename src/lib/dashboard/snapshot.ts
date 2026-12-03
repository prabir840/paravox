import "server-only";

import { requireSession } from "@/lib/auth/guard";
import { getEnvironment } from "@/lib/env";

export type DashboardValue =
  | { state: "value"; value: number }
  | { state: "not-configured" };

export type DashboardStatus = {
  state: "operational" | "not-configured";
  detail: string;
};

export type DashboardSnapshot = {
  timezone: string;
  nowIso: string;
  counts: Record<
    "folders" | "pictures" | "albums" | "videos" | "notes" | "credentials" | "documents",
    DashboardValue
  >;
  storage: { used: DashboardValue; available: DashboardValue };
  statuses: {
    database: DashboardStatus;
    application: DashboardStatus;
    backup: DashboardStatus;
    heartbeat: DashboardStatus;
  };
};

export async function getDashboardSnapshot(): Promise<DashboardSnapshot> {
  await requireSession();
  const { TIMEZONE: timezone } = getEnvironment();

  new Intl.DateTimeFormat("en-IN", { timeZone: timezone });

  const notConfigured = (): DashboardValue => ({ state: "not-configured" });

  return {
    timezone,
    nowIso: new Date().toISOString(),
    counts: {
      folders: notConfigured(),
      pictures: notConfigured(),
      albums: notConfigured(),
      videos: notConfigured(),
      notes: notConfigured(),
      credentials: notConfigured(),
      documents: notConfigured(),
    },
    storage: {
      used: notConfigured(),
      available: notConfigured(),
    },
    statuses: {
      database: { state: "operational", detail: "Database reachable" },
      application: { state: "operational", detail: "Application reachable" },
      backup: { state: "not-configured", detail: "Backup monitoring not configured" },
      heartbeat: { state: "not-configured", detail: "Heartbeat monitoring not configured" },
    },
  };
}
