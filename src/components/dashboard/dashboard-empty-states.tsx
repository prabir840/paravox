import { EmptyState } from "@/components/ui";

const emptyStates = [
  {
    title: "Create your first folder",
    description: "Folders will organize the items in your private vault.",
    action: { href: "/folders", label: "Open folders" },
  },
  { title: "Add your first note", description: "Notes are not configured yet." },
  { title: "Upload your first picture", description: "Picture storage is not configured yet." },
  { title: "Create your first album", description: "Albums are not configured yet." },
  { title: "Upload your first video", description: "Video storage is not configured yet." },
  { title: "Save your first credential", description: "Credential storage is not configured yet." },
  { title: "Add your first document", description: "Document storage is not configured yet." },
] as const;

export function DashboardEmptyStates() {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {emptyStates.map(({ title, description, ...props }) => (
        <EmptyState key={title} title={title} description={description} {...props} />
      ))}
    </div>
  );
}
