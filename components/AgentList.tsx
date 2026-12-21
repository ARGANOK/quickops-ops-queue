import type { Agent, RequestItem } from "@/lib/types";

interface AgentListProps {
  agents: Agent[];
  requests: RequestItem[];
}

function getCapacityBarClass(usedPercentage: number): string {
  if (usedPercentage >= 90) return "bg-[var(--danger)]";
  if (usedPercentage >= 70) return "bg-[var(--warning)]";
  return "bg-[var(--primary)]";
}

export default function AgentList({
  agents,
  requests,
}: AgentListProps) {
  return (
    <div
      id="agents"
      className="scroll-mt-6 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5"
    >
      <div className="mb-4">
        <h3 className="font-semibold text-foreground">
          Agent Capacity
        </h3>
        <p className="text-sm text-[var(--muted)]">
          Current workload of each agent
        </p>
      </div>

      {agents.length === 0 ? (
        <p className="py-6 text-center text-sm text-[var(--muted)]">
          No agents available. Seed the database to load agents.
        </p>
      ) : (
        <div className="space-y-5">
          {agents.map((agent) => {
            const assignedRequests = requests.filter(
              (request) => request.assignedAgentId === agent.id
            );

            const usedCapacity = assignedRequests.reduce(
              (total, request) => total + request.effortPoints,
              0
            );

            const remainingCapacity = Math.max(
              0,
              agent.capacity - usedCapacity
            );

            const usedPercentage =
              agent.capacity > 0
                ? (usedCapacity / agent.capacity) * 100
                : 0;

            return (
              <div key={agent.id}>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {agent.name}
                    </p>
                    <p className="text-xs text-[var(--muted)]">
                      {agent.skills
                        .map((item) => item.skill)
                        .join(", ") || "No skills"}
                    </p>
                  </div>

                  <p className="shrink-0 text-sm text-[var(--muted)]">
                    {usedCapacity}/{agent.capacity} used
                  </p>
                </div>

                <div
                  className="h-2 overflow-hidden rounded-full bg-[var(--surface-secondary)]"
                  role="progressbar"
                  aria-valuenow={usedCapacity}
                  aria-valuemin={0}
                  aria-valuemax={agent.capacity}
                  aria-label={`${agent.name} capacity usage`}
                >
                  <div
                    className={`h-full rounded-full transition-[width] ${getCapacityBarClass(usedPercentage)}`}
                    style={{
                      width: `${Math.min(usedPercentage, 100)}%`,
                    }}
                  />
                </div>

                <p className="mt-1 text-xs text-[var(--muted)]">
                  {remainingCapacity} capacity points remaining
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
