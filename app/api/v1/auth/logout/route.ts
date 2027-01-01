import { NextRequest } from "next/server";
import { createHash } from "crypto";

import { getPrismaClient } from "@/server/db";
import { successResponse, errorResponse } from "@/server/api-response";
import { AppError } from "@/server/errors";

function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export const dynamic = "force-dynamic";
export const POST = async (request: NextRequest) => {
  try {
    const authHeader = request.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      throw new AppError("Authentication required", 401);
    }

    const rawToken = authHeader.substring(7);
    if (!rawToken) {
      throw new AppError("Invalid token", 401);
    }

    const tokenHash = hashSessionToken(rawToken);
    const prisma = getPrismaClient();

    const session = await prisma.session.findUnique({
      where: { tokenHash },
    });

    if (!session) {
      throw new AppError("Invalid session", 401);
    }

    await prisma.session.update({
      where: { id: session.id },
      data: { revokedAt: new Date() },
    });

    return successResponse(null, "Logout successful");
  } catch (error) {
    if (error instanceof AppError) {
      return errorResponse(error, error.message);
    }
    return errorResponse(error, "Logout failed");
  }
};