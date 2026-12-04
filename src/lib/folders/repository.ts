import "server-only";

import { z } from "zod";
import { getSupabaseAdmin } from "@/lib/db/supabase";
import { FolderNameExistsError, FolderNotFoundError, FolderStorageUnavailableError } from "@/lib/folders/errors";
import type { CreateFolderInput, UpdateFolderInput } from "@/lib/folders/validation";

const folderColumns = "id,name,description";

const folderRecordSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  description: z.string().nullable(),
});

export type FolderRecord = z.infer<typeof folderRecordSchema>;

async function getOwnerId(): Promise<string> {
  try {
    const { data, error } = await getSupabaseAdmin()
      .from("owners")
      .select("id")
      .eq("singleton", true)
      .maybeSingle();

    if (error || !data) throw new FolderStorageUnavailableError();
    return z.uuid().parse(data.id);
  } catch {
    throw new FolderStorageUnavailableError();
  }
}

function validateFolderRecord(input: unknown): FolderRecord {
  const result = folderRecordSchema.safeParse(input);
  if (!result.success) throw new FolderStorageUnavailableError();
  return result.data;
}

function handleWriteError(error: { code: string }): never {
  if (error.code === "23505") throw new FolderNameExistsError();
  throw new FolderStorageUnavailableError();
}

function safeRepositoryError(error: unknown): Error {
  if (
    error instanceof FolderNameExistsError ||
    error instanceof FolderNotFoundError ||
    error instanceof FolderStorageUnavailableError
  ) {
    return error;
  }
  return new FolderStorageUnavailableError();
}

export async function listRootFolders(): Promise<FolderRecord[]> {
  const ownerId = await getOwnerId();
  try {
    const { data, error } = await getSupabaseAdmin()
      .from("folders")
      .select(folderColumns)
      .eq("owner_id", ownerId)
      .is("parent_folder_id", null)
      .order("name", { ascending: true });

    if (error || !data) throw new FolderStorageUnavailableError();
    const parsed = z.array(folderRecordSchema).safeParse(data);
    if (!parsed.success) throw new FolderStorageUnavailableError();
    return parsed.data;
  } catch (error) {
    throw safeRepositoryError(error);
  }
}

export async function insertRootFolder(input: CreateFolderInput): Promise<FolderRecord> {
  const ownerId = await getOwnerId();
  try {
    const { data, error } = await getSupabaseAdmin()
      .from("folders")
      .insert({
        owner_id: ownerId,
        parent_folder_id: null,
        name: input.name,
        description: input.description,
      })
      .select(folderColumns)
      .single();

    if (error) handleWriteError(error);
    return validateFolderRecord(data);
  } catch (error) {
    throw safeRepositoryError(error);
  }
}

export async function updateOwnedFolder(
  id: string,
  changes: UpdateFolderInput,
): Promise<FolderRecord> {
  const ownerId = await getOwnerId();
  try {
    const { data, error } = await getSupabaseAdmin()
      .from("folders")
      .update(changes)
      .eq("owner_id", ownerId)
      .eq("id", id)
      .select(folderColumns)
      .maybeSingle();

    if (error) handleWriteError(error);
    if (!data) throw new FolderNotFoundError();
    return validateFolderRecord(data);
  } catch (error) {
    throw safeRepositoryError(error);
  }
}
