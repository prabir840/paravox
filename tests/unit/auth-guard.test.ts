import { describe, expect, it } from "vitest";
import { hasPlausibleSessionToken, isProtectedPath } from "@/lib/auth/proxy-guard";

describe("authentication route guard", () => {
  it("protects vault pages and non-auth API routes", () => {
    expect(isProtectedPath("/dashboard")).toBe(true);
    expect(isProtectedPath("/folders/photos")).toBe(true);
    expect(isProtectedPath("/folders")).toBe(true);
    expect(isProtectedPath("/api/files")).toBe(true);
    expect(isProtectedPath("/api/folders")).toBe(true);
    expect(isProtectedPath("/api/auth/step-one")).toBe(false);
    expect(isProtectedPath("/login")).toBe(false);
    expect(isProtectedPath("/share/example")).toBe(false);
  });

  it("only treats correctly shaped session values as plausible", () => {
    expect(hasPlausibleSessionToken("a".repeat(43))).toBe(true);
    expect(hasPlausibleSessionToken("a".repeat(42))).toBe(false);
    expect(hasPlausibleSessionToken("!".repeat(43))).toBe(false);
    expect(hasPlausibleSessionToken(undefined)).toBe(false);
  });
});
