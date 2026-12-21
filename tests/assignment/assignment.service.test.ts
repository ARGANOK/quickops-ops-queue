
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../../generated/prisma/client";

import { runAssignment } from "../../lib/services/assignment.service";

const adapter = new PrismaBetterSqlite3({
  url: "file:./tests/test.db",
});

const testPrisma = new PrismaClient({ adapter });

async function resetDatabase() {
  await testPrisma.request.deleteMany();
  await testPrisma.agentSkill.deleteMany();
  await testPrisma.agent.deleteMany();
}

async function createAgent(
  id: string,
  capacity: number,
  skills: string[]
) {
  return testPrisma.agent.create({
    data: {
      id,
      name: `Agent ${id}`,
      capacity,
      skills: {
        create: skills.map((skill) => ({ skill })),
      },
    },
  });
}

async function createRequest(
  id: string,
  skill: string,
  effortPoints: number,
  options?: {
    priority?: number;
    assignedAgentId?: string;
  }
) {
  return testPrisma.request.create({
    data: {
      id,
      title: `Test request ${id}`,
      priority: options?.priority ?? 1,
      skill,
      effortPoints,
      ...(options?.assignedAgentId
        ? { assignedAgentId: options.assignedAgentId }
        : {}),
    },
  });
}

describe("Assignment service", () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await testPrisma.$disconnect();
  });

  it("marks a request as no_matching_skill when no agent has the required skill", async () => {
    await createAgent("A1", 5, ["api"]);
    await createRequest("R1", "security", 1);

    const result = await runAssignment(testPrisma);

    expect(result.assignedCount).toBe(0);
    expect(result.unassignedRequests).toEqual([
      {
        id: "R1",
        reason: "no_matching_skill",
      },
    ]);

    const request = await testPrisma.request.findUnique({
      where: { id: "R1" },
    });

    expect(request?.assignedAgentId).toBeNull();
    expect(request?.unassignedReason).toBe("no_matching_skill");
  });

  it("marks a request as no_capacity when skilled agents lack sufficient capacity", async () => {
    await createAgent("A1", 1, ["api"]);
    await createRequest("R1", "api", 2);

    const result = await runAssignment(testPrisma);

    expect(result.assignedCount).toBe(0);
    expect(result.unassignedRequests).toEqual([
      {
        id: "R1",
        reason: "no_capacity",
      },
    ]);
  });

  it("selects the lowest agent ID when eligible agents have equal remaining capacity", async () => {
    await createAgent("A2", 5, ["api"]);
    await createAgent("A1", 5, ["api"]);

    await createRequest("R1", "api", 2);

    const result = await runAssignment(testPrisma);

    expect(result.assignedCount).toBe(1);
    expect(result.assignedRequestIds).toEqual(["R1"]);

    const request = await testPrisma.request.findUnique({
      where: { id: "R1" },
    });

    expect(request?.assignedAgentId).toBe("A1");
  });

  it("does not change previous decisions when assignment runs again", async () => {
    await createAgent("A1", 2, ["api"]);
    await createRequest("R1", "api", 2);

    const firstRun = await runAssignment(testPrisma);

    const firstState = await testPrisma.request.findUnique({
      where: { id: "R1" },
    });

    const secondRun = await runAssignment(testPrisma);

    const secondState = await testPrisma.request.findUnique({
      where: { id: "R1" },
    });

    expect(firstRun.assignedCount).toBe(1);
    expect(secondRun.assignedCount).toBe(0);

    expect(secondState?.assignedAgentId).toBe(
      firstState?.assignedAgentId
    );

    expect(secondState?.unassignedReason).toBe(
      firstState?.unassignedReason
    );
  });

  it("preserves assignments that existed before the assignment run", async () => {
    await createAgent("A1", 5, ["api"]);
    await createAgent("A2", 5, ["api"]);

    await createRequest("R1", "api", 3, {
      assignedAgentId: "A2",
    });

    await createRequest("R2", "api", 3);

    const result = await runAssignment(testPrisma);

    const existingRequest = await testPrisma.request.findUnique({
      where: { id: "R1" },
    });

    const newRequest = await testPrisma.request.findUnique({
      where: { id: "R2" },
    });

    expect(existingRequest?.assignedAgentId).toBe("A2");
    expect(newRequest?.assignedAgentId).toBe("A1");

    expect(result.assignedCount).toBe(1);
    expect(result.assignedRequestIds).toEqual(["R2"]);
  });

  it("prefers the agent with the most remaining capacity after assignment", async () => {
    await createAgent("A1", 5, ["api"]);
    await createAgent("A2", 8, ["api"]);

    await createRequest("R1", "api", 3);

    const result = await runAssignment(testPrisma);
    const request = await testPrisma.request.findUnique({
      where: { id: "R1" },
    });

    expect(result.assignedCount).toBe(1);
    expect(request?.assignedAgentId).toBe("A2");
  });

  it("assigns higher-priority requests before lower-priority ones", async () => {
    await createAgent("A1", 3, ["api"]);

    await createRequest("R-low", "api", 3, { priority: 3 });
    await createRequest("R-high", "api", 3, { priority: 1 });

    const result = await runAssignment(testPrisma);

    const highPriority = await testPrisma.request.findUnique({
      where: { id: "R-high" },
    });
    const lowPriority = await testPrisma.request.findUnique({
      where: { id: "R-low" },
    });

    expect(result.assignedCount).toBe(1);
    expect(result.assignedRequestIds).toEqual(["R-high"]);
    expect(highPriority?.assignedAgentId).toBe("A1");
    expect(lowPriority?.unassignedReason).toBe("no_capacity");
  });

  it("breaks ties using deterministic code-unit order", async () => {
    await createAgent("a1", 5, ["api"]);
    await createAgent("B1", 5, ["api"]);

    await createRequest("R1", "api", 2);

    const result = await runAssignment(testPrisma);
    const request = await testPrisma.request.findUnique({
      where: { id: "R1" },
    });

    expect(result.assignedCount).toBe(1);
    expect(request?.assignedAgentId).toBe("B1");
  });
});
