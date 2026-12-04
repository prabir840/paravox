import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { hasValidOrigin, requireSession, createRootFolder, updateFolderDetails } = vi.hoisted(() => ({
  hasValidOrigin: vi.fn(() => true),
  requireSession: vi.fn().mockResolvedValue({ id: "session" }),
  createRootFolder: vi.fn(),
  updateFolderDetails: vi.fn(),
}));

vi.mock("@/lib/auth/guard", () => {
  class UnauthorizedError extends Error {}
  return { UnauthorizedError, requireSession };
});
vi.mock("@/lib/auth/origin", () => ({ hasValidOrigin }));
vi.mock("@/services/folders", () => ({ createRootFolder, updateFolderDetails }));

import { POST } from "@/app/api/folders/route";
import { PATCH } from "@/app/api/folders/[id]/route";
import { UnauthorizedError } from "@/lib/auth/guard";
import { FolderNameExistsError } from "@/lib/folders/errors";

const folder = {
  id: "00000000-0000-4000-8000-000000000002",
  name: "Archive",
  description: null,
};

function postRequest(body: unknown): Request {
  return new Request("http://localhost/api/folders", {
    method: "POST",
    headers: { origin: "http://localhost", "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("folder API routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    hasValidOrigin.mockReturnValue(true);
    requireSession.mockResolvedValue({ id: "session" });
  });

  it("requires a session before creating a folder", async () => {
    requireSession.mockRejectedValueOnce(new UnauthorizedError());

    const response = await POST(postRequest({ name: "Archive" }));

    expect(response.status).toBe(401);
    expect(createRootFolder).not.toHaveBeenCalled();
  });

  it("rejects cross-origin creates before service access", async () => {
    hasValidOrigin.mockReturnValueOnce(false);

    const response = await POST(postRequest({ name: "Archive" }));

    expect(response.status).toBe(403);
    expect(createRootFolder).not.toHaveBeenCalled();
  });

  it("rejects mutations without an Origin header", async () => {
    const response = await POST(
      new Request("http://localhost/api/folders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: "Archive" }),
      }),
    );

    expect(response.status).toBe(403);
    expect(requireSession).not.toHaveBeenCalled();
  });

  it("validates create input and returns only the folder DTO", async () => {
    const bad = await POST(postRequest({ name: "Archive", owner_id: "forged" }));
    expect(bad.status).toBe(400);
    expect(createRootFolder).not.toHaveBeenCalled();

    createRootFolder.mockResolvedValueOnce(folder);
    const response = await POST(postRequest({ name: "  Archive ", description: " " }));

    expect(response.status).toBe(201);
    expect(createRootFolder).toHaveBeenCalledWith({ name: "Archive", description: null });
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(await response.json()).toEqual({ data: folder });
  });

  it("returns a safe conflict when a root folder name already exists", async () => {
    createRootFolder.mockRejectedValueOnce(new FolderNameExistsError());

    const response = await POST(postRequest({ name: "Archive" }));

    expect(response.status).toBe(409);
    expect(await response.json()).toMatchObject({
      error: { code: "name_exists", message: "A folder with this name already exists here." },
    });
  });

  it("does not expose repository error details", async () => {
    createRootFolder.mockRejectedValueOnce(new Error("private database connection detail"));

    const response = await POST(postRequest({ name: "Archive" }));
    const body = await response.text();

    expect(response.status).toBe(500);
    expect(body).not.toContain("private database connection detail");
    expect(body).toContain("internal_error");
  });

  it("validates folder ids and update fields before service access", async () => {
    const badId = await PATCH(
      new Request("http://localhost/api/folders/nope", {
        method: "PATCH",
        headers: { origin: "http://localhost", "content-type": "application/json" },
        body: JSON.stringify({ name: "Renamed" }),
      }),
      { params: Promise.resolve({ id: "nope" }) },
    );
    expect(badId.status).toBe(400);

    const emptyUpdate = await PATCH(
      new Request(`http://localhost/api/folders/${folder.id}`, {
        method: "PATCH",
        headers: { origin: "http://localhost", "content-type": "application/json" },
        body: JSON.stringify({}),
      }),
      { params: Promise.resolve({ id: folder.id }) },
    );
    expect(emptyUpdate.status).toBe(400);
    expect(updateFolderDetails).not.toHaveBeenCalled();
  });

  it("updates only validated folder details", async () => {
    updateFolderDetails.mockResolvedValueOnce({ ...folder, name: "Renamed" });

    const response = await PATCH(
      new Request(`http://localhost/api/folders/${folder.id}`, {
        method: "PATCH",
        headers: { origin: "http://localhost", "content-type": "application/json" },
        body: JSON.stringify({ name: " Renamed " }),
      }),
      { params: Promise.resolve({ id: folder.id }) },
    );

    expect(response.status).toBe(200);
    expect(updateFolderDetails).toHaveBeenCalledWith(folder.id, { name: "Renamed" });
  });

  it("requires a session before updating a folder", async () => {
    requireSession.mockRejectedValueOnce(new UnauthorizedError());

    const response = await PATCH(
      new Request(`http://localhost/api/folders/${folder.id}`, {
        method: "PATCH",
        headers: { origin: "http://localhost", "content-type": "application/json" },
        body: JSON.stringify({ name: "Renamed" }),
      }),
      { params: Promise.resolve({ id: folder.id }) },
    );

    expect(response.status).toBe(401);
    expect(updateFolderDetails).not.toHaveBeenCalled();
  });
});
