import { NextRequest } from "next/server";
import { createHash } from "crypto";
import argon2 from "argon2";
import { randomUUID } from "crypto";

import { getPrismaClient } from "@/server/db";
import { successResponse, errorResponse } from "@/server/api-response";
import { AppError } from "@/server/errors";
import { checkLoginRateLimit, recordLoginAttempt } from "@/server/auth-guard";

const SESSION_TOKEN_EXPIRY_HOURS = 24 * 7;

function generateSessionToken(): string {
  return randomUUID();
}

function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function isLegacyLaravelHash(passwordHash: string): boolean {
  return passwordHash.startsWith("$2a$") || passwordHash.startsWith("$2y$") || passwordHash.startsWith("$2b$");
}

async function verifyPassword(password: string, passwordHash: string): Promise<boolean> {
  if (isLegacyLaravelHash(passwordHash)) {
    const bcrypt = await import("bcryptjs");
    return bcrypt.compare(password, passwordHash);
  }
  return argon2.verify(passwordHash, password);
}

async function upgradePasswordHash(
  userId: bigint,
  password: string,
  prisma: ReturnType<typeof getPrismaClient>,
): Promise<void> {
  const newHash = await argon2.hash(password);
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash: newHash },
  });
}

export const dynamic = "force-dynamic";
export const POST = async (request: NextRequest) => {
  try {
    // Check rate limit before processing
    const rateLimitResponse = await checkLoginRateLimit(request);
    if (rateLimitResponse) {
      return rateLimitResponse;
    }

    const body = await request.json();
    const { login: loginValue, password } = body as { login: string; password: string };

    if (!loginValue || !password) {
      throw new AppError("Login and password are required", 400);
    }

    const prisma = getPrismaClient();

    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: loginValue },
          { phone: loginValue },
          { username: loginValue },
        ],
      },
    });

    if (!user || !user.passwordHash) {
      throw new AppError("Invalid credentials", 401);
    }

    if (user.status !== "active") {
      throw new AppError("Account is not active", 401);
    }

    const passwordValid = await verifyPassword(password, user.passwordHash);
    if (!passwordValid) {
      throw new AppError("Invalid credentials", 401);
    }

    await upgradePasswordHash(user.id, password, prisma);

    const rawToken = generateSessionToken();
    const tokenHash = hashSessionToken(rawToken);
    const expiresAt = new Date(Date.now() + SESSION_TOKEN_EXPIRY_HOURS * 60 * 60 * 1000);

    const forwardedFor = request.headers.get("x-forwarded-for");
    const ipAddress = forwardedFor
      ? forwardedFor.split(",")[0].trim()
      : request.headers.get("x-real-ip")?.trim();

    const session = await prisma.session.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
        ipAddress,
        userAgent: request.headers.get("user-agent") || undefined,
        lastActivity: 0,
      },
    });

    const responseData = {
      success: true,
      token: rawToken,
      expiresAt,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.roleId,
      },
    };

    recordLoginAttempt(request, true);
    return successResponse(responseData, "Login successful");
  } catch (error) {
    if (error instanceof AppError) {
      // Only record failed attempts for credential errors, not validation errors
      if (error.status === 401) {
        recordLoginAttempt(request, false);
      }
      return errorResponse(error, error.message);
    }
    recordLoginAttempt(request, false);
    return errorResponse(error, "Login failed");
  }
};