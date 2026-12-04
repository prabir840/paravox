import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const environment = {
  FIRST_PASSWORD: "first-secret",
  SECOND_PASSWORD: "second-secret",
  SESSION_SECRET: "session-secret",
  VAULT_ENCRYPTION_KEY: "vault-key",
  SETTINGS_ENCRYPTION_KEY: "settings-key",
  SUPABASE_URL: "https://example.supabase.co",
  SUPABASE_SECRET_KEY: "supabase-secret",
  BLOB_STORAGE_LIMIT_BYTES: 1024,
};

vi.mock("@/lib/env", () => ({ getEnvironment: () => environment }));

import {
  createConfigFingerprint,
  createSessionToken,
  hashSessionToken,
  sessionCookieOptions,
  SESSION_MAX_AGE_SECONDS,
  isSessionUsable,
} from "@/lib/auth/sessions";
import { SESSION_COOKIE_NAME } from "@/lib/auth/constants";

describe("sessions", () => {
  it("creates high-entropy tokens and stores only their deterministic hash", () => {
    const token = createSessionToken();
    expect(token).toHaveLength(43);
    expect(hashSessionToken(token)).toHaveLength(64);
    expect(hashSessionToken(token)).toBe(hashSessionToken(token));
    expect(hashSessionToken(token)).not.toContain(token);
  });

  it("derives a password configuration fingerprint and changes it with either password", () => {
    const original = createConfigFingerprint();
    expect(original).toMatch(/^[a-f0-9]{64}$/);
    environment.FIRST_PASSWORD = "changed-first-secret";
    expect(createConfigFingerprint()).not.toBe(original);
    environment.FIRST_PASSWORD = "first-secret";
    environment.SECOND_PASSWORD = "changed-second-secret";
    expect(createConfigFingerprint()).not.toBe(original);
  });

  it("defines strict host-only cookie settings", () => {
    expect(SESSION_COOKIE_NAME).toBe(process.env.NODE_ENV === "production" ? "__Host-paravox_session" : "paravox_session");
    expect(sessionCookieOptions()).toMatchObject({
      httpOnly: true,
      maxAge: SESSION_MAX_AGE_SECONDS,
      path: "/",
      sameSite: "strict",
    });
  });

  it("rejects expired, idle, revoked, or stale-fingerprint sessions", () => {
    const now = new Date("2026-12-03T12:00:00.000Z");
    const currentFingerprint = createConfigFingerprint();
    const session = {
      config_fingerprint: currentFingerprint,
      created_at: "2026-12-03T00:00:00.000Z",
      last_seen_at: "2026-12-03T11:45:00.000Z",
      expires_at: "2026-12-04T00:00:00.000Z",
      revoked_at: null,
    };

    expect(isSessionUsable(session, now, currentFingerprint)).toBe(true);
    expect(isSessionUsable({ ...session, config_fingerprint: "stale" }, now, currentFingerprint)).toBe(false);
    expect(isSessionUsable({ ...session, revoked_at: "2026-12-03T11:00:00.000Z" }, now, currentFingerprint)).toBe(false);
    expect(isSessionUsable({ ...session, expires_at: "2026-12-03T11:59:59.000Z" }, now, currentFingerprint)).toBe(false);
    expect(isSessionUsable({ ...session, last_seen_at: "2026-12-03T11:29:59.000Z" }, now, currentFingerprint)).toBe(false);
  });
});
