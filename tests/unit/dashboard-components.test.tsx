import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { DashboardClock } from "@/components/dashboard/dashboard-clock";
import { DashboardStatus } from "@/components/dashboard/dashboard-status";
import { StatisticCard } from "@/components/dashboard/statistic-card";

const statuses = {
  database: { state: "operational" as const, detail: "Database reachable" },
  application: { state: "operational" as const, detail: "Application reachable" },
  backup: { state: "not-configured" as const, detail: "Backup monitoring not configured" },
  heartbeat: { state: "not-configured" as const, detail: "Heartbeat monitoring not configured" },
};

describe("dashboard components", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  test("renders configured and unavailable statistics", () => {
    render(
      <>
        <StatisticCard label="Pictures" value={{ state: "value", value: 42 }} />
        <StatisticCard label="Videos" value={{ state: "not-configured" }} />
      </>,
    );

    expect(screen.getByText("42")).toBeDefined();
    expect(screen.getByText("Not configured")).toBeDefined();
  });

  test("renders a semantic time with the supplied ISO date", () => {
    render(<DashboardClock iso="2026-12-03T12:00:00.000Z" timeZone="Asia/Kolkata" />);

    const time = screen.getByRole("time");
    expect(time.getAttribute("dateTime")).toBe("2026-12-03T12:00:00.000Z");
    expect(time.getAttribute("aria-live")).toBe("polite");
    expect(time.textContent).toContain("Dec");
  });

  test("updates when the supplied ISO date or timezone changes", () => {
    const { rerender } = render(
      <DashboardClock iso="2026-12-03T12:00:00.000Z" timeZone="Asia/Kolkata" />,
    );
    const time = screen.getByRole("time");

    rerender(<DashboardClock iso="2026-12-04T00:00:00.000Z" timeZone="UTC" />);

    expect(time.getAttribute("dateTime")).toBe("2026-12-04T00:00:00.000Z");
    expect(time.textContent).toContain("4 Dec");
  });

  test("formats the same instant differently for a changed timezone", () => {
    const { rerender } = render(
      <DashboardClock iso="2026-12-03T12:00:00.000Z" timeZone="UTC" />,
    );
    const time = screen.getByRole("time");
    const utcText = time.textContent;

    rerender(<DashboardClock iso="2026-12-03T12:00:00.000Z" timeZone="Asia/Kolkata" />);

    expect(time.getAttribute("dateTime")).toBe("2026-12-03T12:00:00.000Z");
    expect(time.textContent).not.toBe(utcText);
  });

  test("refreshes the displayed time once per minute", () => {
    vi.setSystemTime(new Date("2026-12-03T12:01:00.000Z"));
    render(<DashboardClock iso="2026-12-03T12:00:00.000Z" timeZone="UTC" />);

    act(() => {
      vi.advanceTimersByTime(60_000);
    });

    expect(screen.getByRole("time").getAttribute("dateTime")).toBe("2026-12-03T12:02:00.000Z");
  });

  test("exposes operational and unavailable status text", () => {
    render(<DashboardStatus statuses={statuses} />);

    expect(screen.getAllByText("Operational")).toHaveLength(2);
    expect(screen.getAllByText("Not configured")).toHaveLength(2);
    expect(screen.getByText("Database reachable")).toBeDefined();
    expect(screen.getByText("Backup monitoring not configured")).toBeDefined();
  });

  test("cleans up its minute interval on unmount", () => {
    const clearIntervalSpy = vi.spyOn(window, "clearInterval");
    const { unmount } = render(
      <DashboardClock iso="2026-12-03T12:00:00.000Z" timeZone="Asia/Kolkata" />,
    );

    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    unmount();

    expect(clearIntervalSpy).toHaveBeenCalledOnce();
    clearIntervalSpy.mockRestore();
  });
});
