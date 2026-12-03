import { EmptyState } from "@/components/ui";

const emptyStates = [
  ["Create your first folder", "Folders will organize the items in your private vault."],
  ["Add your first note", "Notes are not configured yet."],
  ["Upload your first picture", "Picture storage is not configured yet."],
  ["Create your first album", "Albums are not configured yet."],
  ["Upload your first video", "Video storage is not configured yet."],
  ["Save your first credential", "Credential storage is not configured yet."],
  ["Add your first document", "Document storage is not configured yet."],
] as const;

export function DashboardEmptyStates() {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {emptyStates.map(([title, description]) => (
        <EmptyState key={title} title={title} description={description} />
      ))}
    </div>
  );
}
