import Link from "next/link";

const navLinkClass =
  "rounded-lg px-3 py-2 text-sm text-[var(--muted)] transition-colors hover:bg-[var(--surface-secondary)] hover:text-foreground";

const activeNavLinkClass =
  "rounded-lg bg-[var(--primary-soft)] px-3 py-2 text-sm font-medium text-[var(--primary)]";

export default function Sidebar() {
  return (
    <aside className="w-full border-b border-[var(--border)] bg-[var(--surface)] px-5 py-4 md:min-h-screen md:w-60 md:border-b-0 md:border-r">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-[var(--primary)]">
          QuickOps
        </h1>
        <p className="text-xs text-[var(--muted)]">
          Operations Management
        </p>
      </div>

      <nav className="flex gap-3 md:flex-col" aria-label="Primary">
        <Link href="/" className={activeNavLinkClass}>
          Dashboard
        </Link>
        <a href="#requests" className={navLinkClass}>
          Requests
        </a>
        <a href="#agents" className={navLinkClass}>
          Agents
        </a>
      </nav>
    </aside>
  );
}
