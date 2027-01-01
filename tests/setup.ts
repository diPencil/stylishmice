import { vi } from 'vitest';

// Mock server-only to avoid "This module cannot be imported from a Client Component" error
vi.mock('server-only', () => ({}));

// SAFETY GUARD: Prevent tests from running against development/production databases
function validateTestDatabase(): void {
  const raw = process.env.DATABASE_URL || '';
  let url: URL;

  try {
    url = new URL(raw);
  } catch {
    throw new Error('[TEST SAFETY GUARD] Invalid database configuration.');
  }

  if (
    url.protocol !== 'mysql:' ||
    url.hostname !== '127.0.0.1' ||
    url.port !== '3306' ||
    url.pathname !== '/stylishmice_auth_test' ||
    url.search !== '' ||
    url.hash !== ''
  ) {
    throw new Error('[TEST SAFETY GUARD] Only the isolated local authentication test database is allowed.');
  }
}
validateTestDatabase();

// Mock Headers object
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

  get(key: string) {
    return this.headers.get(key.toLowerCase()) || null;
  }

  set(key: string, value: string) {
    this.headers.set(key.toLowerCase(), value);
  }

  has(key: string) {
    return this.headers.has(key.toLowerCase());
  }

  delete(key: string) {
    this.headers.delete(key.toLowerCase());
  }

  forEach(callback: (value: string, key: string) => void) {
    this.headers.forEach((value, key) => callback(value, key));
  }

  keys() {
    return this.headers.keys();
  }

  values() {
    return this.headers.values();
  }

  entries() {
    return this.headers.entries();
  }

  [Symbol.iterator]() {
    return this.headers.entries();
  }
}

// Mock NextRequest for testing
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
    if (typeof this.body === 'string') {
      return JSON.parse(this.body);
    }
    return this.body;
  }
}

// Global test utilities
(globalThis as unknown as Record<string, unknown>).MockNextRequest = MockNextRequest;

// Set test environment variables
// NODE_ENV is read-only in Node.js, skip setting it in test setup
// process.env.NODE_ENV = 'test';

// Prisma client for tests
import { getPrismaClient } from '@/server/db';
export const prisma = getPrismaClient();

// Clean up database between tests
export async function cleanupDatabase() {
  await prisma.session.deleteMany({});
  await prisma.user.deleteMany({});
}

// Create a test user
export async function createTestUser(overrides: Partial<{
  email: string;
  password: string;
  passwordHash: string;
  name: string;
  roleId: bigint;
  status: string;
  phone: string;
  username: string;
}> = {}) {
  const argon2 = await import('argon2');
  const password = overrides.password || 'TestPass123!';
  const passwordHash = overrides.passwordHash || await argon2.hash(password);

  return prisma.user.create({
    data: {
      email: overrides.email || `test-${Date.now()}@example.com`,
      name: overrides.name || 'Test User',
      passwordHash,
      roleId: overrides.roleId || BigInt(1),
      status: (overrides.status as any) || 'active',
      preferredLanguage: 'en',
      phone: overrides.phone,
      username: overrides.username,
    },
  });
}

// Create a test session
export async function createTestSession(userId: bigint, overrides: Partial<{
  token: string;
  expiresAt: Date;
  revokedAt: Date | null;
  ipAddress: string;
  userAgent: string;
}> = {}) {
  const { createHash } = await import('crypto');
  const token = overrides.token || `test-token-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const tokenHash = createHash('sha256').update(token).digest('hex');
  const expiresAt = overrides.expiresAt || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  const session = await prisma.session.create({
    data: {
      userId,
      tokenHash,
      expiresAt,
      revokedAt: overrides.revokedAt || null,
      ipAddress: overrides.ipAddress || '127.0.0.1',
      userAgent: overrides.userAgent || 'Test Agent',
      lastActivity: 0,
    },
  });

  return { session, token, tokenHash };
}

// Helper to make authenticated requests
export function createAuthRequest(url: string, token: string, options: RequestInit = {}) {
  return new MockNextRequest(url, {
    ...options,
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });
}

export { vi };
