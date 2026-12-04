import "server-only";

import { requireSession } from "@/lib/auth/guard";
import { hasValidOrigin } from "@/lib/auth/origin";
import { createFolderSchema } from "@/lib/folders/validation";
import {
  folderErrorResponse,
  folderJson,
  forbiddenFolderRequest,
  invalidFolderRequest,
} from "@/lib/folders/http";
import { createRootFolder } from "@/services/folders";

export async function POST(request: Request) {
  try {
    if (!request.headers.has("origin") || !hasValidOrigin(request)) return forbiddenFolderRequest();
    await requireSession();
  } catch (error) {
    return folderErrorResponse(error);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return invalidFolderRequest();
  }

  const parsed = createFolderSchema.safeParse(body);
  if (!parsed.success) return invalidFolderRequest();

  try {
    return folderJson(await createRootFolder(parsed.data), 201);
  } catch (error) {
    return folderErrorResponse(error);
  }
}
