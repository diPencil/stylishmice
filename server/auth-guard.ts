import "server-only";

import { NextRequest } from "next/server";
import { createHash } from "crypto";

import { getPrismaClient } from "./db";
import { AppError } from "./errors";

/**
 * Rate limiter for login attempts.
 * Uses in-memory store with TTL cleanup. For production, replace with Redis-backed store.
 */
class LoginRateLimiter {
  private attempts = new Map<string, { count: number; firstAttempt: number; lockedUntil: number }>();
  private readonly maxAttempts: number;
  private readonly windowMs: number;
  private readonly lockoutMs: number;

  constructor(
    maxAttempts = 5,
    windowMinutes = 15,
    lockoutMinutes = 15,
  ) {
    this.maxAttempts = maxAttempts;
    this.windowMs = windowMinutes * 60 * 1000;
    this.lockoutMs = lockoutMinutes * 60 * 1000;
    // Cleanup old entries every 5 minutes
    setInterval(() => this.cleanup(), 5 * 60 * 1000);
  }

  private cleanup(): void {
    const now = Date.now();
    for (const [key, value] of this.attempts.entries()) {
      if (value.lockedUntil > 0 && value.lockedUntil < now) {
        // Lockout expired, reset
        this.attempts.delete(key);
      } else if (value.lockedUntil === 0 && now - value.firstAttempt > this.windowMs) {
        // Window expired, reset
        this.attempts.delete(key);
      }
    }
  }

  /**
   * Check if the identifier is currently locked out.
   * Returns { allowed: boolean, retryAfterMs: number }
   */
  check(key: string): { allowed: boolean; retryAfterMs: number } {
    const now = Date.now();
    const record = this.attempts.get(key);

    if (!record) {
      return { allowed: true, retryAfterMs: 0 };
    }

    if (record.lockedUntil > now) {
      return { allowed: false, retryAfterMs: record.lockedUntil - now };
    }

    if (now - record.firstAttempt > this.windowMs) {
      // Window expired, reset
      this.attempts.delete(key);
      return { allowed: true, retryAfterMs: 0 };
    }

    if (record.count >= this.maxAttempts) {
      // Lock out
      record.lockedUntil = now + this.lockoutMs;
      return { allowed: false, retryAfterMs: this.lockoutMs };
    }

    return { allowed: true, retryAfterMs: 0 };
  }

  /**
   * Record a failed attempt.
   */
  recordFailure(key: string): void {
    const now = Date.now();
    const record = this.attempts.get(key);

    if (!record || now - record.firstAttempt > this.windowMs) {
      this.attempts.set(key, { count: 1, firstAttempt: now, lockedUntil: 0 });
    } else {
      record.count += 1;
    }
  }

  /**
   * Record a successful attempt (resets counter).
   */
  recordSuccess(key: string): void {
    this.attempts.delete(key);
  }
}

// Singleton instance
export const loginRateLimiter = new LoginRateLimiter(
  5,   // max 5 attempts
  15,  // per 15 minutes
  15,  // lockout for 15 minutes
);

/**
 * Extract client identifier for rate limiting.
 * Uses IP address from headers with fallback.
 */
function getClientIdentifier(request: NextRequest): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const ip = forwardedFor
    ? forwardedFor.split(",")[0].trim()
    : request.headers.get("x-real-ip")?.trim() || "unknown";
  return ip;
}

/**
 * Verify session token and return session + user if valid.
 * Throws AppError if invalid/expired/revoked.
 */
export async function verifySession(
  request: NextRequest,
): Promise<{ session: { id: bigint; userId: bigint; tokenHash: string; expiresAt: Date; revokedAt: Date | null }; user: { id: bigint; email: string; name: string | null; roleId: bigint | null; status: string } }> {
  const authHeader = request.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    throw new AppError("Authentication required", 401);
  }

  const rawToken = authHeader.substring(7);
  if (!rawToken) {
    throw new AppError("Invalid token", 401);
  }

  const tokenHash = createHash("sha256").update(rawToken).digest("hex");
  const prisma = getPrismaClient();

  const session = await prisma.session.findUnique({
    where: { tokenHash },
    include: { user: true },
  });

  if (!session) {
    throw new AppError("Invalid or expired session", 401);
  }

  const now = new Date();
  if (session.expiresAt <= now) {
    throw new AppError("Session expired", 401);
  }
  if (session.revokedAt !== null) {
    throw new AppError("Session revoked", 401);
  }

  // Update last activity
  await prisma.session.update({
    where: { id: session.id },
    data: { lastActivity: Math.floor(Date.now() / 1000) },
  });

  return {
    session: {
      id: session.id,
      userId: session.userId,
      tokenHash: session.tokenHash,
      expiresAt: session.expiresAt,
      revokedAt: session.revokedAt,
    },
    user: {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
      roleId: session.user.roleId,
      status: session.user.status,
    },
  };
}

/**
 * Higher-order function to protect an API route with authentication.
 * Usage: export const GET = withAuth(async (request, context) => { ... });
 */
export function withAuth<T extends unknown[]>(
  handler: (request: NextRequest, context: { session: { id: bigint; userId: bigint; expiresAt: Date }; user: { id: bigint; email: string; roleId: bigint | null } }, ...args: T) => Promise<Response>,
) {
  return async (request: NextRequest, ...args: T): Promise<Response> => {
    try {
      const { session, user } = await verifySession(request);
      return handler(request, { session, user }, ...args);
    } catch (error) {
      if (error instanceof AppError) {
        const { errorResponse } = await import("./api-response");
        return errorResponse(error, error.message);
      }
      const { errorResponse } = await import("./api-response");
      return errorResponse(error, "Authentication failed");
    }
  };
}

/**
 * Check login rate limit for the current request.
 * Returns response if rate limited, null if allowed.
 */
export async function checkLoginRateLimit(request: NextRequest): Promise<Response | null> {
  const identifier = getClientIdentifier(request);
  const { allowed, retryAfterMs } = loginRateLimiter.check(identifier);

  if (!allowed) {
    const { errorResponse } = await import("./api-response");
    const error = new AppError("Too many login attempts. Please try again later.", 429);
    return errorResponse(error, error.message);
  }

  return null;
}

/**
 * Record login attempt result.
 */
export function recordLoginAttempt(request: NextRequest, success: boolean): void {
  const identifier = getClientIdentifier(request);
  if (success) {
    loginRateLimiter.recordSuccess(identifier);
  } else {
    loginRateLimiter.recordFailure(identifier);
  }
}
