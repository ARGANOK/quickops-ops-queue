-- CreateTable
CREATE TABLE "agents" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "capacity" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "agent_skills" (
    "agentId" TEXT NOT NULL,
    "skill" TEXT NOT NULL,

    PRIMARY KEY ("agentId", "skill"),
    CONSTRAINT "agent_skills_agentId_fkey" FOREIGN KEY ("agentId") REFERENCES "agents" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "requests" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "priority" INTEGER NOT NULL,
    "skill" TEXT NOT NULL,
    "effortPoints" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "assignedAgentId" TEXT,
    "unassignedReason" TEXT,
    CONSTRAINT "requests_assignedAgentId_fkey" FOREIGN KEY ("assignedAgentId") REFERENCES "agents" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "request_assignment_state_check"
    CHECK (
        NOT (
            "assignedAgentId" IS NOT NULL
            AND "unassignedReason" IS NOT NULL
        )
    )
);

-- CreateIndex
CREATE INDEX "agent_skills_skill_idx" ON "agent_skills"("skill");

-- CreateIndex
CREATE INDEX "requests_priority_createdAt_id_idx" ON "requests"("priority", "createdAt", "id");

-- CreateIndex
CREATE INDEX "requests_assignedAgentId_idx" ON "requests"("assignedAgentId");
