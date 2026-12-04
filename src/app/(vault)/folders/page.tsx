import { DashboardNavigation } from "@/components/dashboard/dashboard-navigation";
import { FolderWorkspace } from "@/components/folders/folder-workspace";
import { requireSession } from "@/lib/auth/guard";
import { FolderStorageUnavailableError } from "@/lib/folders/errors";
import type { FolderSummary } from "@/services/folders";
import { getRootFolders } from "@/services/folders";

export default async function FoldersPage() {
  await requireSession();

  let folders: FolderSummary[] = [];
  let storageReady = true;
  try {
    folders = await getRootFolders();
  } catch (error) {
    if (!(error instanceof FolderStorageUnavailableError)) throw error;
    storageReady = false;
  }

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
      <header className="border-b border-cyan-400/20 pb-6">
        <p className="hud-label">Private vault organization</p>
        <h1 className="hud-display mt-2 text-3xl font-semibold text-[var(--hud-white)] sm:text-4xl">
          Folders
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--hud-muted)]">
          Create and update folders for your vault. New folders are created at the root level.
        </p>
      </header>

      <DashboardNavigation currentHref="/folders" />
      <FolderWorkspace folders={folders} storageReady={storageReady} />
    </main>
  );
}
