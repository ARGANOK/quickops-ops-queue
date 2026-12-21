import { NextResponse } from "next/server";

import { runAssignment } from "@/lib/services/assignment.service";

export async function POST() {
  try {
    const result = await runAssignment();

    return NextResponse.json({
      success: true,
      message: "Assignment process completed",
      data: result,
    });
  } catch (error) {
    console.error("POST /api/assign failed:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Assignment process failed",
      },
      { status: 500 }
    );
  }
}