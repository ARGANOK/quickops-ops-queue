export default function Header() {
  return (
    <header className="flex flex-col gap-2 border-b border-[var(--border)] bg-[var(--surface)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="text-lg font-semibold text-foreground">
          Dashboard
        </h2>
        <p className="text-sm text-[var(--muted)]">
          Manage requests and monitor agent assignments.
        </p>
      </div>

      <div className="text-sm text-[var(--muted)]">
        QuickOps Workspace
      </div>
    </header>
  );
}
