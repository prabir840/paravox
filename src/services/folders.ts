import "server-only";

import { insertRootFolder, listRootFolders, updateOwnedFolder, type FolderRecord } from "@/lib/folders/repository";
import type { CreateFolderInput, UpdateFolderInput } from "@/lib/folders/validation";

export type FolderSummary = Pick<FolderRecord, "id" | "name" | "description">;

export async function getRootFolders(): Promise<FolderSummary[]> {
  return listRootFolders();
}

export async function createRootFolder(input: CreateFolderInput): Promise<FolderSummary> {
  return insertRootFolder(input);
}

export async function updateFolderDetails(
  id: string,
  changes: UpdateFolderInput,
): Promise<FolderSummary> {
  return updateOwnedFolder(id, changes);
}
