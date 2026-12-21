import "dotenv/config";

import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../generated/prisma/client";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./dev.db",
});

const prisma = new PrismaClient({ adapter });

interface SeedAgent {
  id: string;
  name: string;
  skills: string[];
  capacityPoints: number;
}

interface SeedRequest {
  id: string;
  title: string;
  priority: number;
  createdAt: string;
  skill: string;
  effortPoints: number;
}

interface SeedData {
  agents: SeedAgent[];
  requests: SeedRequest[];
}

async function main() {
  const seedFilePath = join(process.cwd(), "seed.json");
  const fileContent = await readFile(seedFilePath, "utf-8");
  const seedData: SeedData = JSON.parse(fileContent);

  await prisma.$transaction(async (tx) => {
    for (const agent of seedData.agents) {
      await tx.agent.upsert({
        where: { id: agent.id },
        create: {
          id: agent.id,
          name: agent.name,
          capacity: agent.capacityPoints,
        },
        update: {
          name: agent.name,
          capacity: agent.capacityPoints,
        },
      });

      for (const skill of agent.skills) {
        await tx.agentSkill.upsert({
          where: {
            agentId_skill: {
              agentId: agent.id,
              skill,
            },
          },
          create: {
            agentId: agent.id,
            skill,
          },
          update: {},
        });
      }
    }

    for (const request of seedData.requests) {
      await tx.request.upsert({
        where: { id: request.id },
        create: request,
        update: {
          title: request.title,
          priority: request.priority,
          createdAt: request.createdAt,
          skill: request.skill,
          effortPoints: request.effortPoints,
        },
      });
    }
  });

  const [agentCount, skillCount, requestCount] = await Promise.all([
    prisma.agent.count(),
    prisma.agentSkill.count(),
    prisma.request.count(),
  ]);

  console.log("Database seeding completed.");
  console.log(`Agents: ${agentCount}`);
  console.log(`Agent skills: ${skillCount}`);
  console.log(`Requests: ${requestCount}`);
}

main()
  .catch((error) => {
    console.error("Database seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
