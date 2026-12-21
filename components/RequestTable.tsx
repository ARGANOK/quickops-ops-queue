import type { RequestItem } from "@/lib/types";
import {
  getPriorityLabel,
  getUnassignedReasonLabel,
} from "@/lib/labels";

interface RequestTableProps {
  requests: RequestItem[];
  priorityFilter: string;
  assignmentFilter: string;
  onPriorityChange: (value: string) => void;
  onAssignmentChange: (value: string) => void;
}

function getPriorityBadgeClass(priority: number): string {
  if (priority === 1) {
    return "bg-[var(--danger-soft)] text-[var(--danger)]";
  }

  if (priority === 2) {
    return "bg-[var(--warning-soft)] text-[var(--warning)]";
  }

  return "bg-[var(--surface-secondary)] text-[var(--muted)]";
}

export default function RequestTable({
  requests,
  priorityFilter,
  assignmentFilter,
  onPriorityChange,
  onAssignmentChange,
}: RequestTableProps) {
  const filteredRequests = requests.filter((request) => {
    const matchesPriority =
      priorityFilter === "all" ||
      request.priority.toString() === priorityFilter;

    if (assignmentFilter === "assigned") {
      return matchesPriority && request.assignedAgentId !== null;
    }

    if (assignmentFilter === "unassigned") {
      return matchesPriority && request.assignedAgentId === null;
    }

    return matchesPriority;
  });

  return (
    <div
      id="requests"
      className="scroll-mt-6 rounded-lg border border-[var(--border)] bg-[var(--surface)]"
    >
      <div className="flex flex-col gap-4 border-b border-[var(--border)] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-semibold text-foreground">
            Request Queue
          </h3>
          <p className="text-sm text-[var(--muted)]">
            View and filter incoming requests
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={priorityFilter}
            onChange={(event) => onPriorityChange(event.target.value)}
            className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
            aria-label="Filter by priority"
          >
            <option value="all">All priorities</option>
            <option value="1">High priority</option>
            <option value="2">Medium priority</option>
            <option value="3">Low priority</option>
          </select>

          <select
            value={assignmentFilter}
            onChange={(event) =>
              onAssignmentChange(event.target.value)
            }
            className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
            aria-label="Filter by assignment"
          >
            <option value="all">All requests</option>
            <option value="assigned">Assigned</option>
            <option value="unassigned">Unassigned</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[750px] text-left text-sm">
          <thead className="bg-[var(--surface-secondary)] text-xs uppercase text-[var(--muted)]">
            <tr>
              <th className="px-5 py-3">Request</th>
              <th className="px-5 py-3">Priority</th>
              <th className="px-5 py-3">Skill</th>
              <th className="px-5 py-3">Effort</th>
              <th className="px-5 py-3">Assigned Agent</th>
              <th className="px-5 py-3">Status / Reason</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[var(--border)]">
            {filteredRequests.map((request) => (
              <tr
                key={request.id}
                className="hover:bg-[var(--surface-secondary)]"
              >
                <td className="px-5 py-4">
                  <p className="font-medium text-foreground">
                    {request.title}
                  </p>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    {request.id}
                  </p>
                </td>

                <td className="px-5 py-4">
                  <span
                    className={`rounded-full px-2 py-1 text-xs font-medium ${getPriorityBadgeClass(request.priority)}`}
                  >
                    {getPriorityLabel(request.priority)}
                  </span>
                </td>

                <td className="px-5 py-4 capitalize">
                  {request.skill}
                </td>

                <td className="px-5 py-4">
                  {request.effortPoints} points
                </td>

                <td className="px-5 py-4">
                  {request.assignedAgent?.name ?? "—"}
                </td>

                <td className="px-5 py-4">
                  {request.assignedAgentId ? (
                    <span className="rounded-full bg-[var(--success-soft)] px-2 py-1 text-xs font-medium text-[var(--success)]">
                      Assigned
                    </span>
                  ) : request.unassignedReason ? (
                    <span className="text-xs text-[var(--danger)]">
                      {getUnassignedReasonLabel(request.unassignedReason)}
                    </span>
                  ) : (
                    <span className="text-xs text-[var(--muted)]">
                      Pending
                    </span>
                  )}
                </td>
              </tr>
            ))}

            {filteredRequests.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-5 py-8 text-center text-[var(--muted)]"
                >
                  {requests.length === 0
                    ? "No requests yet. Create one to get started."
                    : "No requests match the current filters."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
