import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Button, Card, EmptyState, Progress } from "@/components/ui";

test("renders the shared HUD components with accessible states", () => {
  render(
    <Card eyebrow="Storage" title="Usage">
      <Progress label="Upload" value={42.4} />
      <Button loading>Save</Button>
      <EmptyState title="Nothing here yet" description="Your private items will appear here." />
    </Card>,
  );

  expect(screen.getByRole("heading", { name: "Usage" })).toBeDefined();
  expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("42.4");
  expect(screen.getByRole("button", { name: "Working…" }).getAttribute("aria-busy")).toBe("true");
  expect(screen.getByText("Nothing here yet")).toBeDefined();
});

test("supports a nested card heading level", () => {
  render(<Card title="Archive" titleLevel={3}>Private records</Card>);

  expect(screen.getByRole("heading", { level: 3, name: "Archive" })).toBeDefined();
});
