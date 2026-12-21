import { prisma } from "../db";

export async function findAllAgents() {
  return prisma.agent.findMany({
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
}
