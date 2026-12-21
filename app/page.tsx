"use client";

import { useEffect, useState } from "react";

import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import SummaryCards from "@/components/SummaryCards";
import AgentList from "@/components/AgentList";
import RequestTable from "@/components/RequestTable";
import CreateRequestForm from "@/components/CreateRequestForm";

import type {
  Agent,
  RequestItem,
  ApiResponse,
  AssignmentResult,
} from "@/lib/types";

async function fetchDashboardData(signal?: AbortSignal): Promise<{
  agents: Agent[];
  requests: RequestItem[];
}> {
  const [agentsResponse, requestsResponse] = await Promise.all([
    fetch("/api/agents", { signal }),
    fetch("/api/requests", { signal }),
  ]);

  const agentsResult: ApiResponse<Agent[]> = await agentsResponse.json();
  const requestsResult: ApiResponse<RequestItem[]> =
    await requestsResponse.json();

  if (!agentsResponse.ok || !agentsResult.success) {
    throw new Error(agentsResult.error || "Unable to load agents.");
  }

  if (!requestsResponse.ok || !requestsResult.success) {
    throw new Error(requestsResult.error || "Unable to load requests.");
  }

  return {
    agents: agentsResult.data ?? [],
    requests: requestsResult.data ?? [],
  };
}

export default function Home() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [requests, setRequests] = useState<RequestItem[]>([]);

  const [loading, setLoading] = useState(true);
  const [assigning, setAssigning] = useState(false);

  const [dashboardError, setDashboardError] = useState("");
  const [error, setError] = useState("");
  const [assignmentMessage, setAssignmentMessage] = useState("");

  const [priorityFilter, setPriorityFilter] = useState("all");
  const [assignmentFilter, setAssignmentFilter] = useState("all");

  useEffect(() => {
    const controller = new AbortController();

    fetchDashboardData(controller.signal)
      .then((data) => {
        setAgents(data.agents);
        setRequests(data.requests);
        setDashboardError("");
      })
      .catch((loadError: unknown) => {
        if (controller.signal.aborted) return;

        if (loadError instanceof Error) {
          setDashboardError(loadError.message);
        } else {
          setDashboardError("Unable to load dashboard data.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, []);

  async function loadDashboard() {
    setLoading(true);
    setDashboardError("");

    try {
      const data = await fetchDashboardData();
      setAgents(data.agents);
      setRequests(data.requests);
    } catch (loadError) {
      if (loadError instanceof Error) {
        setDashboardError(loadError.message);
      } else {
        setDashboardError("Unable to load dashboard data.");
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleAssignment() {
    setAssigning(true);
    setError("");
    setAssignmentMessage("");

    try {
      const response = await fetch("/api/assign", {
        method: "POST",
      });

      const result: ApiResponse<AssignmentResult> =
        await response.json();

      if (!response.ok || !result.success || !result.data) {
        throw new Error(result.error || "Assignment process failed.");
      }

      const assignedCount = result.data.assignedCount;
      const unassignedCount = result.data.unassignedRequests.length;

      if (assignedCount === 0 && unassignedCount === 0) {
        setAssignmentMessage(
          "No new requests were available for assignment. Existing assignments were preserved."
        );
      } else {
        setAssignmentMessage(
          `Assignment completed. ${assignedCount} request(s) assigned and ${unassignedCount} new request(s) could not be assigned.`
        );
      }

      await loadDashboard();
    } catch (assignError) {
      if (assignError instanceof Error) {
        setError(assignError.message);
      } else {
        setError("Unable to run assignment.");
      }
    } finally {
      setAssigning(false);
    }
  }

  const assignedCount = requests.filter(
    (request) => request.assignedAgentId !== null
  ).length;

  const unassignedCount = requests.length - assignedCount;

  return (
    <div className="flex min-h-screen flex-col bg-background md:flex-row">
      <Sidebar />

      <div className="min-w-0 flex-1">
        <Header />

        <main className="space-y-6 p-4 sm:p-6 lg:p-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-bold text-foreground">
                Overview
              </h2>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Monitor your requests and agent workload.
              </p>
            </div>

            <button
              type="button"
              onClick={handleAssignment}
              disabled={assigning || loading || !!dashboardError}
              className="rounded-md bg-[var(--primary)] px-4 py-2.5 text-sm font-medium text-white hover:bg-[var(--primary-hover)] disabled:opacity-60"
            >
              {assigning ? "Running..." : "Run Assignment"}
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-md border border-red-200 bg-[var(--danger-soft)] p-3 text-sm text-[var(--danger)]"
            >
              {error}
            </div>
          )}

          {assignmentMessage && (
            <div
              role="status"
              className="rounded-md border border-green-200 bg-[var(--success-soft)] p-3 text-sm text-[var(--success)]"
            >
              {assignmentMessage}
            </div>
          )}

          {loading ? (
            <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-10 text-center text-sm text-[var(--muted)]">
              Loading dashboard...
            </div>
          ) : dashboardError ? (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-[var(--danger-soft)] p-6"
            >
              <h3 className="font-semibold text-[var(--danger)]">
                Unable to load dashboard
              </h3>
              <p className="mt-2 text-sm text-[var(--danger)]">
                {dashboardError}
              </p>
              <button
                type="button"
                onClick={() => void loadDashboard()}
                className="mt-4 rounded-md bg-[var(--danger)] px-4 py-2 text-sm font-medium text-white hover:opacity-90"
              >
                Retry
              </button>
            </div>
          ) : (
            <>
              <SummaryCards
                totalRequests={requests.length}
                assignedRequests={assignedCount}
                unassignedRequests={unassignedCount}
                totalAgents={agents.length}
              />

              <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                <div className="xl:col-span-2">
                  <AgentList agents={agents} requests={requests} />
                </div>
                <div>
                  <CreateRequestForm onRequestCreated={loadDashboard} />
                </div>
              </div>

              <RequestTable
                requests={requests}
                priorityFilter={priorityFilter}
                assignmentFilter={assignmentFilter}
                onPriorityChange={setPriorityFilter}
                onAssignmentChange={setAssignmentFilter}
              />
            </>
          )}
        </main>
      </div>
    </div>
  );
}
