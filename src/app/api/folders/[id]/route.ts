import "server-only";

import { requireSession } from "@/lib/auth/guard";
import { hasValidOrigin } from "@/lib/auth/origin";
import { folderIdSchema, updateFolderSchema } from "@/lib/folders/validation";
import {
  folderErrorResponse,
  folderJson,
  forbiddenFolderRequest,
  invalidFolderRequest,
} from "@/lib/folders/http";
import { updateFolderDetails } from "@/services/folders";

type FolderRouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: FolderRouteContext) {
  try {
    if (!request.headers.has("origin") || !hasValidOrigin(request)) return forbiddenFolderRequest();
    await requireSession();
  } catch (error) {
    return folderErrorResponse(error);
  }

  let id: string;
  try {
    id = folderIdSchema.parse((await context.params).id);
  } catch {
    return invalidFolderRequest();
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return invalidFolderRequest();
  }

  const parsed = updateFolderSchema.safeParse(body);
  if (!parsed.success) return invalidFolderRequest();

  try {
    return folderJson(await updateFolderDetails(id, parsed.data));
  } catch (error) {
    return folderErrorResponse(error);
  }
}
