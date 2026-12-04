import Link from "next/link";

type NavigationItem = {
  label: string;
  href?: string;
};

const navigationItems: NavigationItem[] = [
  { label: "Notes" },
  { label: "Pictures" },
  { label: "Videos" },
  { label: "Usernames & Passwords" },
  { label: "Documents" },
  { label: "Folders", href: "/folders" },
  { label: "Storage Management" },
  { label: "AI Intelligence" },
  { label: "Settings" },
];

export function DashboardNavigation({ currentHref = "/dashboard" }: { currentHref?: string }) {
  return (
    <nav aria-label="Vault sections" className="border border-cyan-400/25 bg-[var(--hud-panel)]/90 p-4 shadow-[var(--hud-glow-cyan)]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="hud-label">Navigation</p>
          <p className="mt-1 text-sm text-[var(--hud-muted)]">Vault sections</p>
        </div>
        <Link
          href="/dashboard"
          aria-current={currentHref === "/dashboard" ? "page" : undefined}
          className={`inline-flex min-h-11 items-center border px-4 py-2 font-semibold transition ${currentHref === "/dashboard" ? "border-cyan-300/70 bg-cyan-400/10 text-cyan-100" : "border-cyan-400/20 text-cyan-100 hover:border-cyan-300/60 hover:bg-cyan-400/10"}`}
        >
          Dashboard
        </Link>
      </div>

      <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {navigationItems.map(({ label, href }) => (
          <li key={label}>
            {href ? (
              <Link
                href={href}
                aria-current={currentHref === href ? "page" : undefined}
                className={`block min-h-11 border px-3 py-2 text-sm text-cyan-100 ${currentHref === href ? "border-cyan-300/70 bg-cyan-400/10" : "border-cyan-400/20 hover:border-cyan-300/60 hover:bg-cyan-400/10"}`}
              >
                {label}
              </Link>
            ) : (
              <span aria-disabled="true" className="flex min-h-11 items-center justify-between border border-cyan-400/10 px-3 py-2 text-sm text-[var(--hud-muted)]">
                <span>{label}</span>
                <span className="hud-label text-[0.6rem]">Soon</span>
              </span>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
