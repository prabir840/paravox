import "server-only";

import { UnauthorizedError } from "@/lib/auth/guard";
import {
  FolderNameExistsError,
  FolderNotFoundError,
  FolderStorageUnavailableError,
} from "@/lib/folders/errors";

const headers = { "Cache-Control": "private, no-store" };

export function folderJson(data: unknown, status = 200): Response {
  return Response.json({ data }, { status, headers });
}

export function folderErrorResponse(error: unknown): Response {
  if (error instanceof UnauthorizedError) {
    return Response.json(
      { error: { code: "unauthenticated", message: "Sign in to manage folders." } },
      { status: 401, headers },
    );
  }

  if (error instanceof FolderNameExistsError) {
    return Response.json(
      { error: { code: "name_exists", message: "A folder with this name already exists here." } },
      { status: 409, headers },
    );
  }

  if (error instanceof FolderNotFoundError) {
    return Response.json(
      { error: { code: "not_found", message: "This folder is no longer available." } },
      { status: 404, headers },
    );
  }

  if (error instanceof FolderStorageUnavailableError) {
    return Response.json(
      { error: { code: "storage_unavailable", message: "Folder storage is not ready. Try again later." } },
      { status: 503, headers },
    );
  }

  return Response.json(
    { error: { code: "internal_error", message: "The folder could not be saved." } },
    { status: 500, headers },
  );
}

export function invalidFolderRequest(): Response {
  return Response.json(
    { error: { code: "invalid_input", message: "Check the folder details and try again." } },
    { status: 400, headers },
  );
}

export function forbiddenFolderRequest(): Response {
  return Response.json(
    { error: { code: "forbidden", message: "This request could not be verified." } },
    { status: 403, headers },
  );
}
