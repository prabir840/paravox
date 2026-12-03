import { beforeEach, describe, expect, test, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { environment, getEnvironmentMock, requireSessionMock } = vi.hoisted(() => ({
  environment: { TIMEZONE: "Asia/Kolkata" },
  getEnvironmentMock: vi.fn(() => ({ TIMEZONE: "Asia/Kolkata" })),
  requireSessionMock: vi.fn(async () => ({ id: "session-id" })),
}));

vi.mock("@/lib/env", () => ({
  getEnvironment: getEnvironmentMock,
}));
vi.mock("@/lib/auth/guard", () => ({
  requireSession: requireSessionMock,
}));

import { getDashboardSnapshot } from "@/lib/dashboard/snapshot";

describe("dashboard snapshot", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getEnvironmentMock.mockReturnValue(environment);
  });

  test("returns the server dashboard contract with unavailable data states", async () => {
    const snapshot = await getDashboardSnapshot();

    expect(requireSessionMock).toHaveBeenCalledOnce();
    expect(snapshot.timezone).toBe("Asia/Kolkata");
    expect(snapshot.nowIso).toMatch(/^\d{4}-\d{2}-\d{2}T.*Z$/);
    expect(snapshot.counts).toEqual({
      folders: { state: "not-configured" },
      pictures: { state: "not-configured" },
      albums: { state: "not-configured" },
      videos: { state: "not-configured" },
      notes: { state: "not-configured" },
      credentials: { state: "not-configured" },
      documents: { state: "not-configured" },
    });
    expect(snapshot.storage).toEqual({
      used: { state: "not-configured" },
      available: { state: "not-configured" },
    });
    expect(snapshot.statuses).toEqual({
      database: { state: "operational", detail: "Database reachable" },
      application: { state: "operational", detail: "Application reachable" },
      backup: { state: "not-configured", detail: "Backup monitoring not configured" },
      heartbeat: { state: "not-configured", detail: "Heartbeat monitoring not configured" },
    });
  });

  test("uses the validated Asia/Kolkata default timezone", async () => {
    environment.TIMEZONE = "Asia/Kolkata";

    await expect(getDashboardSnapshot()).resolves.toMatchObject({
      timezone: "Asia/Kolkata",
    });
  });

  test("propagates guard errors before accessing the environment", async () => {
    const guardError = new Error("Authentication required");
    requireSessionMock.mockRejectedValueOnce(guardError);

    await expect(getDashboardSnapshot()).rejects.toBe(guardError);
    expect(getEnvironmentMock).not.toHaveBeenCalled();
  });

  test("keeps the canonical timestamp in UTC ISO format", async () => {
    const snapshot = await getDashboardSnapshot();

    expect(snapshot.nowIso).toBe(new Date(snapshot.nowIso).toISOString());
    expect(snapshot.nowIso.endsWith("Z")).toBe(true);
  });

  test("does not include raw errors in returned status details", async () => {
    const snapshot = await getDashboardSnapshot();
    const serialized = JSON.stringify(snapshot);

    expect(serialized).not.toContain("Error");
    expect(serialized).not.toContain("Supabase");
    expect(serialized).not.toContain("stack");
  });
});
