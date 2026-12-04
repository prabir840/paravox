"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button, Card } from "@/components/ui";
import type { FolderSummary } from "@/services/folders";
import { createFolderSchema, updateFolderSchema } from "@/lib/folders/validation";

type FolderWorkspaceProps = {
  folders: FolderSummary[];
  storageReady: boolean;
};

function getErrorCode(payload: unknown): string | undefined {
  if (typeof payload !== "object" || payload === null || !("error" in payload)) return undefined;
  const error = payload.error;
  if (typeof error !== "object" || error === null || !("code" in error)) return undefined;
  return typeof error.code === "string" ? error.code : undefined;
}

function errorMessage(code: string | undefined): string {
  switch (code) {
    case "name_exists":
      return "A folder with that name already exists at the root level.";
    case "not_found":
      return "This folder is no longer available. Refresh the page and try again.";
    case "storage_unavailable":
      return "Folder storage is unavailable. Check the database setup and try again.";
    case "unauthenticated":
      return "Your session has expired. Sign in again to manage folders.";
    default:
      return "The folder could not be saved. Try again.";
  }
}

async function readErrorCode(response: Response): Promise<string | undefined> {
  try {
    return getErrorCode(await response.json());
  } catch {
    return undefined;
  }
}

export function FolderWorkspace({ folders, storageReady }: FolderWorkspaceProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [pending, setPending] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [editError, setEditError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  async function createFolder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreateError(null);
    setStatus(null);

    const parsed = createFolderSchema.safeParse({ name, description });
    if (!parsed.success) {
      setCreateError(parsed.error.issues[0]?.message ?? "Check the folder details and try again.");
      return;
    }

    setPending(true);
    try {
      const response = await fetch("/api/folders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      if (!response.ok) {
        setCreateError(errorMessage(await readErrorCode(response)));
        return;
      }

      setName("");
      setDescription("");
      setStatus("Folder created.");
      router.refresh();
    } catch {
      setCreateError("The folder could not be saved. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  function startEditing(folder: FolderSummary) {
    setEditingId(folder.id);
    setEditName(folder.name);
    setEditDescription(folder.description ?? "");
    setEditError(null);
    setStatus(null);
  }

  async function updateFolder(event: FormEvent<HTMLFormElement>, folderId: string) {
    event.preventDefault();
    setEditError(null);
    setStatus(null);

    const parsed = updateFolderSchema.safeParse({ name: editName, description: editDescription });
    if (!parsed.success) {
      setEditError(parsed.error.issues[0]?.message ?? "Check the folder details and try again.");
      return;
    }

    setPending(true);
    try {
      const response = await fetch(`/api/folders/${encodeURIComponent(folderId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      if (!response.ok) {
        setEditError(errorMessage(await readErrorCode(response)));
        return;
      }

      setEditingId(null);
      setStatus("Folder details updated.");
      router.refresh();
    } catch {
      setEditError("The folder could not be saved. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  if (!storageReady) {
    return (
      <p role="alert" className="border border-orange-300/50 bg-orange-400/10 p-5 text-sm leading-6 text-orange-100">
        Folder storage is unavailable. Check the database setup, then reload this page.
      </p>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(17rem,0.8fr)_minmax(0,1.2fr)]">
      <Card title="Create a root folder" eyebrow="New folder">
        <form className="flex flex-col gap-4" onSubmit={createFolder}>
          <div className="flex flex-col gap-2">
            <label htmlFor="new-folder-name" className="text-sm font-medium text-white">Folder name</label>
            <input
              id="new-folder-name"
              name="name"
              autoComplete="off"
              required
              maxLength={255}
              disabled={pending}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="min-h-11 border border-cyan-300/35 bg-[var(--hud-black)] px-3 py-2 text-white placeholder:text-[var(--hud-muted)]"
            />
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="new-folder-description" className="text-sm font-medium text-white">Description <span className="font-normal text-[var(--hud-muted)]">(optional)</span></label>
            <textarea
              id="new-folder-description"
              name="description"
              maxLength={2000}
              rows={4}
              disabled={pending}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="resize-y border border-cyan-300/35 bg-[var(--hud-black)] px-3 py-2 text-white placeholder:text-[var(--hud-muted)]"
            />
            <p className="text-xs text-[var(--hud-muted)]">Up to 2,000 characters.</p>
          </div>
          {createError ? <p role="alert" className="text-sm text-orange-200">{createError}</p> : null}
          <Button type="submit" loading={pending}>Create folder</Button>
        </form>
      </Card>

      <section aria-labelledby="root-folders-heading" className="flex flex-col gap-4">
        <div>
          <p className="hud-label">Root level</p>
          <h2 id="root-folders-heading" className="mt-2 text-xl font-semibold text-white">Your folders</h2>
        </div>
        {folders.length === 0 ? (
          <div className="flex min-h-48 flex-col justify-center border border-dashed border-cyan-400/25 bg-[var(--hud-panel)]/60 px-6 py-8">
            <h3 className="text-lg font-semibold text-white">No folders yet</h3>
            <p className="mt-2 text-sm leading-6 text-[var(--hud-muted)]">Create a folder to start organizing your private vault.</p>
          </div>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {folders.map((folder) => (
              <li key={folder.id}>
                <Card title={folder.name} titleLevel={3}>
                  {editingId === folder.id ? (
                    <form className="flex flex-col gap-4" onSubmit={(event) => updateFolder(event, folder.id)}>
                      <div className="flex flex-col gap-2">
                        <label htmlFor={`folder-name-${folder.id}`} className="text-sm font-medium text-white">Folder name</label>
                        <input
                          id={`folder-name-${folder.id}`}
                          name="name"
                          required
                          maxLength={255}
                          disabled={pending}
                          value={editName}
                          onChange={(event) => setEditName(event.target.value)}
                          className="min-h-11 border border-cyan-300/35 bg-[var(--hud-black)] px-3 py-2 text-white"
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <label htmlFor={`folder-description-${folder.id}`} className="text-sm font-medium text-white">Description <span className="font-normal text-[var(--hud-muted)]">(optional)</span></label>
                        <textarea
                          id={`folder-description-${folder.id}`}
                          name="description"
                          maxLength={2000}
                          rows={3}
                          disabled={pending}
                          value={editDescription}
                          onChange={(event) => setEditDescription(event.target.value)}
                          className="resize-y border border-cyan-300/35 bg-[var(--hud-black)] px-3 py-2 text-white"
                        />
                      </div>
                      {editError ? <p role="alert" className="text-sm text-orange-200">{editError}</p> : null}
                      <div className="flex flex-wrap gap-3">
                        <Button type="submit" loading={pending}>Save details</Button>
                        <Button
                          type="button"
                          variant="secondary"
                          disabled={pending}
                          onClick={() => {
                            setEditError(null);
                            setEditingId(null);
                          }}
                        >
                          Cancel
                        </Button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <p className="min-h-10 break-words text-sm leading-5 text-[var(--hud-muted)]">
                        {folder.description || "No description."}
                      </p>
                      <Button
                        type="button"
                        variant="secondary"
                        disabled={pending}
                        className="mt-4"
                        onClick={() => startEditing(folder)}
                      >
                        Edit details
                      </Button>
                    </>
                  )}
                </Card>
              </li>
            ))}
          </ul>
        )}
        {status ? <p role="status" className="text-sm text-cyan-100">{status}</p> : null}
      </section>
    </div>
  );
}
