export type UnassignedReason = "no_matching_skill" | "no_capacity";

const PRIORITY_LABELS: Record<number, string> = {
  1: "High",
  2: "Medium",
  3: "Low",
};

const UNASSIGNED_REASON_LABELS: Record<UnassignedReason, string> = {
  no_matching_skill: "No matching skill",
  no_capacity: "Insufficient capacity",
};

export function getPriorityLabel(priority: number): string {
  return PRIORITY_LABELS[priority] ?? "Unknown";
}

export function getUnassignedReasonLabel(reason: string | null): string {
  if (!reason) return "";
  return (
    UNASSIGNED_REASON_LABELS[reason as UnassignedReason] ?? reason
  );
}
