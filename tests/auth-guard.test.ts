import { vi } from 'vitest';
import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import { createHash } from 'crypto';

// Mock server-only
vi.mock('server-only', () => ({}));

import { loginRateLimiter, verifySession, withAuth, checkLoginRateLimit, recordLoginAttempt } from '@/server/auth-guard';
import { getPrismaClient } from '@/server/db';
import argon2 from 'argon2';
import { randomUUID } from 'crypto';
import { PrismaClient } from '@prisma/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';

// Mock Headers
class MockHeaders {
  private headers: Map<string, string>;
  constructor(init?: Record<string, string> | string[][] | Headers) {
    this.headers = new Map();
    if (init) {
      if (init instanceof Headers) {
        init.forEach((value, key) => this.headers.set(key.toLowerCase(), value));
      } else if (Array.isArray(init)) {
        init.forEach(([key, value]) => this.headers.set(key.toLowerCase(), value));
      } else {
        Object.entries(init).forEach(([key, value]) => this.headers.set(key.toLowerCase(), value));
      }
    }
  }
  get(key: string) { return this.headers.get(key.toLowerCase()) || null; }
  set(key: string, value: string) { this.headers.set(key.toLowerCase(), value); }
  has(key: string) { return this.headers.has(key.toLowerCase()); }
  delete(key: string) { this.headers.delete(key.toLowerCase()); }
  forEach(callback: (value: string, key: string) => void) { this.headers.forEach((value, key) => callback(value, key)); }
  keys() { return this.headers.keys(); }
  values() { return this.headers.values(); }
  entries() { return this.headers.entries(); }
  [Symbol.iterator]() { return this.headers.entries(); }
}

// Mock NextRequest
class MockNextRequest {
  private body: any;
  public headers: MockHeaders;
  public method: string;
  constructor(input: string | URL | RequestInfo, init?: RequestInit) {
    this.method = init?.method || 'GET';
    this.headers = new MockHeaders(init?.headers);
    this.body = init?.body;
  }
  async json() {
    if (typeof this.body === 'string') return JSON.parse(this.body);
    return this.body;
  }
}

globalThis.MockNextRequest = MockNextRequest as any;
process.env.NODE_ENV = 'test';
// DATABASE_URL is set by test setup with safety guard
// process.env.DATABASE_URL = 'mysql://root:@127.0.0.1:3306/stylishmice_auth_test';

const adapter = new PrismaMariaDb({
  host: "127.0.0.1", port: 3306, user: "root", password: "", database: "stylishmice_auth_test",
});
const prisma = new PrismaClient({ adapter });

describe('Auth Guard', () => {
  beforeEach(async () => {
    await prisma.session.deleteMany({});
    await prisma.user.deleteMany({});
    // Reset rate limiter
    (loginRateLimiter as any).attempts.clear();
  });

  afterAll(async () => {
    await prisma.session.deleteMany({});
    await prisma.user.deleteMany({});
    await prisma.$disconnect();
  });

  it('loginRateLimiter should allow first attempt', () => {
    const result = loginRateLimiter.check('test-ip-1');
    expect(result.allowed).toBe(true);
    expect(result.retryAfterMs).toBe(0);
  });

  it('loginRateLimiter should block after max attempts', () => {
    const ip = 'test-ip-2';
    for (let i = 0; i < 5; i++) {
      loginRateLimiter.recordFailure(ip);
    }
    const result = loginRateLimiter.check(ip);
    expect(result.allowed).toBe(false);
    expect(result.retryAfterMs).toBeGreaterThan(0);
  });

  it('loginRateLimiter should reset on success', () => {
    const ip = 'test-ip-3';
    for (let i = 0; i < 4; i++) {
      loginRateLimiter.recordFailure(ip);
    }
    loginRateLimiter.recordSuccess(ip);
    const result = loginRateLimiter.check(ip);
    expect(result.allowed).toBe(true);
  });

  it('verifySession should reject missing auth header', async () => {
    const request = new MockNextRequest('http://localhost/api/test', {
      method: 'GET',
    });
    await expect(verifySession(request)).rejects.toThrow('Authentication required');
  });

  it('verifySession should reject malformed auth header', async () => {
    const request = new MockNextRequest('http://localhost/api/test', {
      method: 'GET',
      headers: { Authorization: 'Basic invalid' },
    });
    await expect(verifySession(request)).rejects.toThrow('Authentication required');
  });

  it('verifySession should reject empty Bearer token', async () => {
    const request = new MockNextRequest('http://localhost/api/test', {
      method: 'GET',
      headers: { Authorization: 'Bearer ' },
    });
    await expect(verifySession(request)).rejects.toThrow('Invalid token');
  });

  it('verifySession should reject non-existent token', async () => {
    const request = new MockNextRequest('http://localhost/api/test', {
      method: 'GET',
      headers: { Authorization: 'Bearer nonexistent-token' },
    });
    await expect(verifySession(request)).rejects.toThrow('Invalid or expired session');
  });

  it('verifySession should accept valid session', async () => {
    // Create user
    const password = 'ValidPass123!';
    const passwordHash = await argon2.hash(password);
    const user = await prisma.user.create({
      data: {
        email: `test-${Date.now()}@example.com`,
        name: 'Test User',
        passwordHash,
        roleId: BigInt(1),
        status: 'active',
        preferredLanguage: 'en',
      },
    });

    // Create session
    const rawToken = randomUUID();
    const tokenHash = createHash("sha256").update(rawToken).digest("hex");
    const expiresAt = new Date(Date.now() + 24 * 7 * 60 * 60 * 1000);

    await prisma.session.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
        ipAddress: '127.0.0.1',
        userAgent: 'Test Agent',
        lastActivity: 0,
      },
    });

    // Verify session
    const request = new MockNextRequest('http://localhost/api/test', {
      method: 'GET',
      headers: { Authorization: `Bearer ${rawToken}` },
    });

    const result = await verifySession(request);
    expect(result.user.id).toBe(user.id);
    expect(result.user.email).toBe(user.email);
    expect(result.session.userId).toBe(user.id);

    // Cleanup
    await prisma.session.deleteMany({ where: { userId: user.id } });
    await prisma.user.delete({ where: { id: user.id } });
  });

  it('withAuth should wrap handler and pass session context', async () => {
    // Create user and session
    const password = 'ValidPass123!';
    const passwordHash = await argon2.hash(password);
    const user = await prisma.user.create({
      data: {
        email: `test-${Date.now()}@example.com`,
        name: 'Test User',
        passwordHash,
        roleId: BigInt(1),
        status: 'active',
        preferredLanguage: 'en',
      },
    });

    const rawToken = randomUUID();
    const tokenHash = createHash("sha256").update(rawToken).digest("hex");
    const expiresAt = new Date(Date.now() + 24 * 7 * 60 * 60 * 1000);

    await prisma.session.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
        ipAddress: '127.0.0.1',
        userAgent: 'Test Agent',
        lastActivity: 0,
      },
    });

    // Create handler wrapped with withAuth
    const handler = withAuth(async (request, context) => {
      return new Response(JSON.stringify({ userId: context.session.userId.toString() }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    });

    const request = new MockNextRequest('http://localhost/api/test', {
      method: 'GET',
      headers: { Authorization: `Bearer ${rawToken}` },
    });

    const response = await handler(request);
    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.userId).toBe(user.id.toString());

    // Cleanup
    await prisma.session.deleteMany({ where: { userId: user.id } });
    await prisma.user.delete({ where: { id: user.id } });
  });

  it('withAuth should reject invalid session', async () => {
    const handler = withAuth(async (request, context) => {
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    });

    const request = new MockNextRequest('http://localhost/api/test', {
      method: 'GET',
      headers: { Authorization: 'Bearer invalid-token' },
    });

    const response = await handler(request);
    expect(response.status).toBe(401);
    const data = await response.json();
    expect(data.success).toBe(false);
  });

  it('checkLoginRateLimit should allow under limit', async () => {
    const request = new MockNextRequest('http://localhost/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '192.168.1.100' },
    });
    const result = await checkLoginRateLimit(request);
    expect(result).toBeNull();
  });

  it('checkLoginRateLimit should block over limit', async () => {
    const request = new MockNextRequest('http://localhost/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '192.168.1.101' },
    });
    // Record 5 failures
    for (let i = 0; i < 5; i++) {
      recordLoginAttempt(request, false);
    }
    const result = await checkLoginRateLimit(request);
    expect(result).not.toBeNull();
    expect(result!.status).toBe(429);
  });

  it('recordLoginAttempt should track failures and successes', () => {
    const request = new MockNextRequest('http://localhost/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '192.168.1.102' },
    });
    recordLoginAttempt(request, false);
    recordLoginAttempt(request, false);
    recordLoginAttempt(request, true); // Should reset
    recordLoginAttempt(request, false);
    
    const result = loginRateLimiter.check('192.168.1.102');
    expect(result.allowed).toBe(true);
  });
});
