import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { requireSession, getRootFolders } = vi.hoisted(() => ({
  requireSession: vi.fn().mockResolvedValue({ id: "session" }),
  getRootFolders: vi.fn(),
}));
const navigation = vi.hoisted(() => ({ refresh: vi.fn() }));

vi.mock("@/lib/auth/guard", () => ({ requireSession }));
vi.mock("@/services/folders", () => ({ getRootFolders }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: navigation.refresh }) }));

import FoldersPage from "@/app/(vault)/folders/page";
import { FolderStorageUnavailableError } from "@/lib/folders/errors";

afterEach(cleanup);

describe("folders page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requireSession.mockResolvedValue({ id: "session" });
    getRootFolders.mockResolvedValue([]);
  });

  it("requires a session and shows the root folder workspace", async () => {
    render(await FoldersPage());

    expect(requireSession).toHaveBeenCalledOnce();
    expect(getRootFolders).toHaveBeenCalledOnce();
    expect(screen.getByRole("heading", { name: "Folders" })).toBeDefined();
    expect(screen.getByRole("heading", { name: "Create a root folder" })).toBeDefined();
    expect(screen.getByText("No folders yet")).toBeDefined();
    expect(
      within(screen.getByRole("navigation", { name: "Vault sections" }))
        .getByRole("link", { name: "Folders" })
        .getAttribute("aria-current"),
    ).toBe("page");
  });

  it("shows an unavailable message when folder storage is not ready", async () => {
    getRootFolders.mockRejectedValueOnce(new FolderStorageUnavailableError());

    render(await FoldersPage());

    expect(screen.getByRole("alert").textContent).toContain("database setup");
    expect(screen.queryByRole("button", { name: "Create folder" })).toBeNull();
  });
});
