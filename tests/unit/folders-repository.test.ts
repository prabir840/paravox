import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { getSupabaseAdmin, from, ownersQuery, foldersQuery } = vi.hoisted(() => {
  const chain = () => ({
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    is: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    update: vi.fn().mockReturnThis(),
    single: vi.fn(),
    maybeSingle: vi.fn(),
  });
  const owners = chain();
  const folders = chain();
  const fromMock = vi.fn((table: string) => (table === "owners" ? owners : folders));
  return {
    getSupabaseAdmin: vi.fn(() => ({ from: fromMock })),
    from: fromMock,
    ownersQuery: owners,
    foldersQuery: folders,
  };
});

vi.mock("@/lib/db/supabase", () => ({ getSupabaseAdmin }));

import { insertRootFolder, listRootFolders, updateOwnedFolder } from "@/lib/folders/repository";
import { FolderNameExistsError, FolderNotFoundError } from "@/lib/folders/errors";

const ownerId = "00000000-0000-4000-8000-000000000001";
const folderId = "00000000-0000-4000-8000-000000000002";
const folder = {
  id: folderId,
  name: "Archive",
  description: null,
};

describe("folder repository", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    ownersQuery.maybeSingle.mockResolvedValue({ data: { id: ownerId }, error: null });
  });

  it("lists only root folders belonging to the singleton owner", async () => {
    foldersQuery.order.mockResolvedValue({ data: [folder], error: null });

    await expect(listRootFolders()).resolves.toEqual([folder]);
    expect(from).toHaveBeenNthCalledWith(1, "owners");
    expect(ownersQuery.eq).toHaveBeenCalledWith("singleton", true);
    expect(from).toHaveBeenNthCalledWith(2, "folders");
    expect(foldersQuery.eq).toHaveBeenCalledWith("owner_id", ownerId);
    expect(foldersQuery.is).toHaveBeenCalledWith("parent_folder_id", null);
  });

  it("sets owner and root parent on create in server code", async () => {
    foldersQuery.single.mockResolvedValue({ data: folder, error: null });

    await insertRootFolder({ name: "Archive", description: null });

    expect(foldersQuery.insert).toHaveBeenCalledWith({
      owner_id: ownerId,
      parent_folder_id: null,
      name: "Archive",
      description: null,
    });
  });

  it("filters updates by both folder id and owner id", async () => {
    foldersQuery.maybeSingle.mockResolvedValue({ data: folder, error: null });

    await updateOwnedFolder(folderId, { description: "Private records" });

    expect(foldersQuery.update).toHaveBeenCalledWith({ description: "Private records" });
    expect(foldersQuery.eq).toHaveBeenCalledWith("owner_id", ownerId);
    expect(foldersQuery.eq).toHaveBeenCalledWith("id", folderId);
  });

  it("maps duplicate names and missing folders to safe domain errors", async () => {
    foldersQuery.single.mockResolvedValue({ data: null, error: { code: "23505" } });
    await expect(insertRootFolder({ name: "Archive", description: null })).rejects.toBeInstanceOf(FolderNameExistsError);

    foldersQuery.maybeSingle.mockResolvedValue({ data: null, error: null });
    await expect(updateOwnedFolder(folderId, { name: "Renamed" })).rejects.toBeInstanceOf(FolderNotFoundError);
  });
});
