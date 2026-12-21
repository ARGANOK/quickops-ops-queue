interface SummaryCardsProps {
  totalRequests: number;
  assignedRequests: number;
  unassignedRequests: number;
  totalAgents: number;
}

export default function SummaryCards({
  totalRequests,
  assignedRequests,
  unassignedRequests,
  totalAgents,
}: SummaryCardsProps) {
  const cards = [
    { title: "Total Requests", value: totalRequests },
    { title: "Assigned", value: assignedRequests },
    { title: "Unassigned", value: unassignedRequests },
    { title: "Total Agents", value: totalAgents },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.title}
          className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5"
        >
          <p className="text-sm text-[var(--muted)]">{card.title}</p>
          <p className="mt-2 text-2xl font-bold text-foreground">
            {card.value}
          </p>
        </div>
      ))}
    </div>
  );
}
