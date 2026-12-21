import { connection, NextResponse } from "next/server";

import { findAllAgents } from "@/lib/repositories/agent.repository";

export async function GET() {
  // better-sqlite3 executes synchronously, so opt out of Cache Components prerendering explicitly.
  await connection();

  try {
    const agents = await findAllAgents();

    return NextResponse.json({
      success: true,
      data: agents,
    });
  } catch (error) {
    console.error("GET /api/agents failed:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Unable to retrieve agents",
      },
      { status: 500 }
    );
  }
}
