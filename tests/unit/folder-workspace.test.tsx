import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ refresh: vi.fn() }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: mocks.refresh }),
}));

import { FolderWorkspace } from "@/components/folders/folder-workspace";

const folder = {
  id: "00000000-0000-4000-8000-000000000002",
  name: "Archive",
  description: "Private records",
};

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("folder workspace", () => {
  it("creates a root folder and refreshes the server-rendered list", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ data: folder }), { status: 201 }),
    );
    vi.stubGlobal("fetch", fetchMock);

    render(<FolderWorkspace folders={[]} storageReady />);
    fireEvent.change(screen.getByRole("textbox", { name: "Folder name" }), {
      target: { value: "Archive" },
    });
    fireEvent.change(screen.getByRole("textbox", { name: /Description/ }), {
      target: { value: "Private records" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create folder" }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledOnce());
    expect(fetchMock).toHaveBeenCalledWith("/api/folders", expect.objectContaining({ method: "POST" }));
    expect(mocks.refresh).toHaveBeenCalledOnce();
    expect(screen.getByRole("status").textContent).toBe("Folder created.");
  });

  it("allows editing a folder description", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ data: { ...folder, description: null } }), { status: 200 }),
    );
    vi.stubGlobal("fetch", fetchMock);

    render(<FolderWorkspace folders={[folder]} storageReady />);
    fireEvent.click(screen.getByRole("button", { name: "Edit details" }));
    fireEvent.change(screen.getAllByRole("textbox", { name: /Description/ })[1], {
      target: { value: "" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save details" }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledOnce());
    expect(fetchMock).toHaveBeenCalledWith(`/api/folders/${folder.id}`, expect.objectContaining({ method: "PATCH" }));
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ name: "Archive", description: null });
    expect(mocks.refresh).toHaveBeenCalledOnce();
  });

  it("shows an unavailable state without rendering unusable controls", () => {
    render(<FolderWorkspace folders={[]} storageReady={false} />);

    expect(screen.getByRole("alert").textContent).toContain("database setup");
    expect(screen.queryByRole("button", { name: "Create folder" })).toBeNull();
  });
});
