import { NextRequest } from "next/server";
import { createHash } from "crypto";

import { getPrismaClient } from "@/server/db";
import { successResponse, errorResponse } from "@/server/api-response";
import { AppError } from "@/server/errors";

function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function validateSession(session: {
  id: bigint;
  userId: bigint;
  tokenHash: string;
  expiresAt: Date;
  revokedAt: Date | null;
}, tokenHash: string): boolean {
  const now = new Date();
  return (
    session.tokenHash === tokenHash &&
    session.expiresAt > now &&
    session.revokedAt === null
  );
}

export const dynamic = "force-dynamic";
export const GET = async (request: NextRequest) => {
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
      include: { user: true },
    });

    if (!session || !validateSession(session, tokenHash)) {
      throw new AppError("Invalid or expired session", 401);
    }

    await prisma.session.update({
      where: { id: session.id },
      data: { lastActivity: Math.floor(Date.now() / 1000) },
    });

    const user = session.user;
    const responseData = {
      id: user.id,
      email: user.email,
      name: user.name,
      phone: user.phone,
      role: user.roleId,
      status: user.status,
      preferredLanguage: user.preferredLanguage,
      avatarUrl: user.avatarUrl,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };

    return successResponse(responseData, "Authenticated");
  } catch (error) {
    if (error instanceof AppError) {
      return errorResponse(error, error.message);
    }
    return errorResponse(error, "Session validation failed");
  }
};