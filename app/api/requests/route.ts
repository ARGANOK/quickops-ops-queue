import { connection, NextRequest, NextResponse } from "next/server";

import {
  createRequest,
  findAllRequests,
} from "@/lib/repositories/request.repository";
import { CreateRequestSchema } from "@/lib/validations/request";

export async function GET() {
  // better-sqlite3 executes synchronously, so opt out of Cache Components prerendering explicitly.
  await connection();

  try {
    const requests = await findAllRequests();

    return NextResponse.json({
      success: true,
      data: requests,
    });
  } catch (error) {
    console.error("GET /api/requests failed:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Unable to retrieve requests",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: "Request body must contain valid JSON",
      },
      { status: 400 }
    );
  }

  const validation = CreateRequestSchema.safeParse(body);

  if (!validation.success) {
    return NextResponse.json(
      {
        success: false,
        error: "Request validation failed",
        details: validation.error.issues,
      },
      { status: 400 }
    );
  }

  try {
    const createdRequest = await createRequest(validation.data);

    return NextResponse.json(
      {
        success: true,
        message: "Request created successfully",
        data: createdRequest,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/requests failed:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Unable to create request",
      },
      { status: 500 }
    );
  }
}
