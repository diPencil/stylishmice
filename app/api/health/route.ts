import { NextResponse } from "next/server";

import { getPrismaClient } from "@/server/db";
import { errorResponse, successResponse } from "@/server/api-response";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await getPrismaClient().$queryRaw`SELECT 1 AS ok`;
    return successResponse(
      { database: "connected", timestamp: new Date().toISOString() },
      "Backend foundation is available",
    );
  } catch (error) {
    return errorResponse(error, "Database health check failed");
  }
}
