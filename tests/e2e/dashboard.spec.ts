import { loadEnvConfig } from "@next/env";
import { expect, test, type Page } from "@playwright/test";

loadEnvConfig(process.cwd());

function requireCredential(name: "FIRST_PASSWORD" | "SECOND_PASSWORD"): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is required for authenticated dashboard tests`);
  }
  return value;
}

async function signIn(page: Page) {
  const firstPassword = requireCredential("FIRST_PASSWORD");
  const secondPassword = requireCredential("SECOND_PASSWORD");

  await page.goto("/login");
  await page.getByLabel("First password").fill(firstPassword);
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page).toHaveURL(/\/login\/step-two$/);
  await page.getByLabel("Second password").fill(secondPassword);
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page).toHaveURL(/\/welcome|\/dashboard/);
}

test.describe("dashboard", () => {
  test("redirects anonymous navigation to login", async ({ page }) => {
    await page.goto("/dashboard");

    await expect(page).toHaveURL(/\/login(?:\?.*)?$/);
    await expect(page.getByRole("heading", { level: 1, name: "PARAVOX" })).toBeVisible();
  });

  test("shows status and empty states at desktop width", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await signIn(page);
    await page.goto("/dashboard");

    await expect(page.getByRole("heading", { level: 1, name: "PARAVOX Dashboard" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "System status" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "Create your first folder" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "Add your first document" })).toBeVisible();
  });

  test("does not overflow horizontally on a narrow viewport", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await signIn(page);
    await page.goto("/dashboard");

    const hasNoHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    );

    expect(hasNoHorizontalOverflow).toBe(true);
  });

  test("remains usable with reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await signIn(page);
    await page.goto("/dashboard");

    await expect(page.getByRole("heading", { level: 1, name: "PARAVOX Dashboard" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "Getting started" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "Create your first folder" })).toBeVisible();
  });
});
