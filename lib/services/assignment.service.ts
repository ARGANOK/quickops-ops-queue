
import { prisma } from "../db";
import { PrismaClient } from "../../generated/prisma/client";
import type { UnassignedReason } from "../labels";

export async function runAssignment(
  client: PrismaClient = prisma
) {
  return client.$transaction(async (tx) => {
    const agents = await tx.agent.findMany({
      include: {
        skills: {
          select: {
            skill: true,
          },
        },
      },
      orderBy: {
        id: "asc",
      },
    });

    const existingAssignments = await tx.request.findMany({
      where: {
        assignedAgentId: {
          not: null,
        },
      },
      select: {
        assignedAgentId: true,
        effortPoints: true,
      },
    });

    const usedCapacity = new Map<string, number>();

    for (const assignment of existingAssignments) {
      if (!assignment.assignedAgentId) continue;

      const current =
        usedCapacity.get(assignment.assignedAgentId) ?? 0;

      usedCapacity.set(
        assignment.assignedAgentId,
        current + assignment.effortPoints
      );
    }

    const remainingCapacity = new Map<string, number>();

    for (const agent of agents) {
      const used = usedCapacity.get(agent.id) ?? 0;
      remainingCapacity.set(agent.id, agent.capacity - used);
    }

    const pendingRequests = await tx.request.findMany({
      where: {
        assignedAgentId: null,
        unassignedReason: null,
      },
      orderBy: [
        { priority: "asc" },
        { createdAt: "asc" },
        { id: "asc" },
      ],
    });

    const assignedRequestIds: string[] = [];
    const unassignedRequests: {
      id: string;
      reason: UnassignedReason;
    }[] = [];

    for (const request of pendingRequests) {
      const matchingAgents = agents.filter((agent) =>
        agent.skills.some(
          (agentSkill) => agentSkill.skill === request.skill
        )
      );

      if (matchingAgents.length === 0) {
        const reason: UnassignedReason = "no_matching_skill";

        await tx.request.update({
          where: { id: request.id },
          data: { unassignedReason: reason },
        });

        unassignedRequests.push({ id: request.id, reason });
        continue;
      }

      const eligibleAgents = matchingAgents
        .filter((agent) => {
          const remaining = remainingCapacity.get(agent.id) ?? 0;
          return remaining >= request.effortPoints;
        })
        .sort((a, b) => {
          const remainingA = remainingCapacity.get(a.id) ?? 0;
          const remainingB = remainingCapacity.get(b.id) ?? 0;
          const afterAssignmentA = remainingA - request.effortPoints;
          const afterAssignmentB = remainingB - request.effortPoints;

          if (afterAssignmentA !== afterAssignmentB) {
            return afterAssignmentB - afterAssignmentA;
          }

          if (a.id < b.id) return -1;
          if (a.id > b.id) return 1;
          return 0;
        });

      if (eligibleAgents.length === 0) {
        const reason: UnassignedReason = "no_capacity";

        await tx.request.update({
          where: { id: request.id },
          data: { unassignedReason: reason },
        });

        unassignedRequests.push({ id: request.id, reason });
        continue;
      }

      const selectedAgent = eligibleAgents[0];

      await tx.request.update({
        where: { id: request.id },
        data: {
          assignedAgentId: selectedAgent.id,
          unassignedReason: null,
        },
      });

      const currentRemaining =
        remainingCapacity.get(selectedAgent.id) ?? 0;

      remainingCapacity.set(
        selectedAgent.id,
        currentRemaining - request.effortPoints
      );

      assignedRequestIds.push(request.id);
    }

    return {
      assignedCount: assignedRequestIds.length,
      assignedRequestIds,
      unassignedRequests,
    };
  });
}
