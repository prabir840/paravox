import { cleanup, render, screen, within } from "@testing-library/react";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

const { getDashboardSnapshotMock } = vi.hoisted(() => ({
  getDashboardSnapshotMock: vi.fn(),
}));

vi.mock("@/lib/dashboard/snapshot", () => ({
  getDashboardSnapshot: getDashboardSnapshotMock,
}));

import DashboardPage from "@/app/(vault)/dashboard/page";
import { proxy } from "@/proxy";
import { isProtectedPath } from "@/lib/auth/proxy-guard";

const snapshot = {
  timezone: "Asia/Kolkata",
  nowIso: "2026-12-03T12:00:00.000Z",
  counts: {
    folders: { state: "not-configured" as const },
    pictures: { state: "not-configured" as const },
    albums: { state: "not-configured" as const },
    videos: { state: "not-configured" as const },
    notes: { state: "not-configured" as const },
    credentials: { state: "not-configured" as const },
    documents: { state: "not-configured" as const },
  },
  storage: {
    used: { state: "not-configured" as const },
    available: { state: "not-configured" as const },
  },
  statuses: {
    database: { state: "operational" as const, detail: "Database reachable" },
    application: { state: "operational" as const, detail: "Application reachable" },
    backup: { state: "not-configured" as const, detail: "Backup monitoring not configured" },
    heartbeat: { state: "not-configured" as const, detail: "Heartbeat monitoring not configured" },
  },
};

describe("dashboard page", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    vi.clearAllMocks();
    getDashboardSnapshotMock.mockResolvedValue(snapshot);
  });

  test("consumes the server snapshot and renders the dashboard states", async () => {
    render(await DashboardPage());

    expect(getDashboardSnapshotMock).toHaveBeenCalledOnce();
    expect(screen.getByRole("heading", { name: "PARAVOX Dashboard" })).toBeDefined();
    for (const title of [
      "Create your first folder",
      "Add your first note",
      "Upload your first picture",
      "Create your first album",
      "Upload your first video",
      "Save your first credential",
      "Add your first document",
    ]) {
      expect(screen.getByRole("heading", { name: title })).toBeDefined();
    }
  });

  test("does not render fabricated sample content or unfinished destinations", async () => {
    const { container } = render(await DashboardPage());
    const text = container.textContent ?? "";

    expect(text).not.toMatch(/sample|example|IMG_|DSC_|Untitled/i);
    expect(container.querySelectorAll("button")).toHaveLength(0);
  });

  test("renders accessible navigation for the planned vault sections", async () => {
    render(await DashboardPage());

    const navigation = screen.getByRole("navigation", { name: "Vault sections" });
    const navigationQueries = within(navigation);
    expect(navigationQueries.getByRole("link", { name: "Dashboard" }).getAttribute("href")).toBe("/dashboard");

    for (const label of [
      "Notes",
      "Pictures",
      "Videos",
      "Usernames & Passwords",
      "Documents",
      "Storage Management",
      "AI Intelligence",
      "Settings",
    ]) {
      const item = navigationQueries.getByText(label);
      expect(item.closest("[aria-disabled='true']")).not.toBeNull();
    }

    expect(navigationQueries.getByRole("link", { name: "Folders" }).getAttribute("href")).toBe("/folders");
    expect(screen.getByRole("link", { name: "Open folders" }).getAttribute("href")).toBe("/folders");
  });

  test("keeps the dashboard protected by the proxy decision", () => {
    expect(isProtectedPath("/dashboard")).toBe(true);
    expect(isProtectedPath("/dashboard/anything")).toBe(true);
  });

  test("redirects an anonymous dashboard request to login", () => {
    const response = proxy(new NextRequest("http://localhost/dashboard"));

    expect(response.status).toBe(307);
    expect(new URL(response.headers.get("location") ?? "").pathname).toBe("/login");
  });
});
