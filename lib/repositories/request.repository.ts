import { prisma } from "../db";
import type { CreateRequestInput } from "../validations/request";

export async function findAllRequests() {
  return prisma.request.findMany({
    include: {
      assignedAgent: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: [
      { priority: "asc" },
      { createdAt: "asc" },
      { id: "asc" },
    ],
  });
}

export async function createRequest(data: CreateRequestInput) {
  return prisma.request.create({
    data: {
      id: crypto.randomUUID(),
      title: data.title,
      priority: data.priority,
      skill: data.skill,
      effortPoints: data.effortPoints,
    },
  });
}
