
import { prisma } from "../lib/db";

async function main() {
  const [agents, skills, requests] = await Promise.all([
    prisma.agent.count(),
    prisma.agentSkill.count(),
    prisma.request.count(),
  ]);

  console.log("Database verification successful:");
  console.log({
    agents,
    skills,
    requests,
  });
}

main()
  .catch((error) => {
    console.error("Database verification failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
