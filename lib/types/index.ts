
export interface Agent {
  id: string;
  name: string;
  capacity: number;
  skills: {
    skill: string;
  }[];
}

export interface AssignedAgent {
  id: string;
  name: string;
}

export interface RequestItem {
  id: string;
  title: string;
  priority: number;
  skill: string;
  effortPoints: number;
  createdAt: string;
  assignedAgentId: string | null;
  unassignedReason: string | null;
  assignedAgent: AssignedAgent | null;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface AssignmentResult {
  assignedCount: number;
  assignedRequestIds: string[];
  unassignedRequests: {
    id: string;
    reason: string;
  }[];
}
