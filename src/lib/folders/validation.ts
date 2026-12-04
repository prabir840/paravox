import { z } from "zod";

const folderName = z.string().trim().min(1, "Enter a folder name.").max(255, "Folder names can be at most 255 characters.");
const folderDescription = z
  .string()
  .trim()
  .max(2000, "Descriptions can be at most 2,000 characters.")
  .transform((value) => value || null)
  .nullable();

export const folderIdSchema = z.uuid();

export const createFolderSchema = z
  .object({
    name: folderName,
    description: folderDescription.optional(),
  })
  .strict()
  .transform(({ description, ...folder }) => ({
    ...folder,
    description: description ?? null,
  }));

export const updateFolderSchema = z
  .object({
    name: folderName.optional(),
    description: folderDescription.optional(),
  })
  .strict()
  .refine((changes) => Object.keys(changes).length > 0, "Change the folder name or description.");

export type CreateFolderInput = z.infer<typeof createFolderSchema>;
export type UpdateFolderInput = z.infer<typeof updateFolderSchema>;
