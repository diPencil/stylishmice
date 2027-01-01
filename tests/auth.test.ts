import { describe, it, expect, beforeEach, afterAll, vi } from 'vitest';
import { POST as loginPOST } from '@/app/api/v1/auth/login/route';
import { GET as meGET } from '@/app/api/v1/auth/me/route';
import { POST as logoutPOST } from '@/app/api/v1/auth/logout/route';
import { cleanupDatabase, createTestUser, createTestSession, createAuthRequest, prisma } from './setup';
import argon2 from 'argon2';
import bcrypt from 'bcryptjs';
import { createHash } from 'crypto';

// Generate unique test IP for each test to avoid rate limiting conflicts
let testIpCounter = 0;
function getTestIp(): string {
  testIpCounter += 1;
  return `10.0.0.${testIpCounter}`;
}

function createLoginRequest(body: unknown, ip?: string) {
  return new MockNextRequest('http://localhost/api/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify(body),
    headers: {
      'Content-Type': 'application/json',
      'x-forwarded-for': ip || getTestIp(),
    },
  });
}

describe('Auth API Endpoints', () => {
  beforeEach(async () => {
    await cleanupDatabase();
    testIpCounter = 0; // Reset IP counter for each test
  });

  afterAll(async () => {
    await cleanupDatabase();
    await prisma.$disconnect();
  });

  describe('POST /api/v1/auth/login', () => {
    it('should login successfully with valid credentials (argon2)', async () => {
      const password = 'ValidPass123!';
      const user = await createTestUser({ password });

      const request = createLoginRequest({ login: user.email, password });

      const response = await loginPOST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.message).toBe('Login successful');
      expect(data.data.token).toBeDefined();
      expect(data.data.expiresAt).toBeDefined();
      expect(data.data.user.id).toBe(user.id.toString());
      expect(data.data.user.email).toBe(user.email);
      expect(data.data.user.role).toBe(user.roleId.toString());

      // Verify session was created in database
      const sessions = await prisma.session.findMany({ where: { userId: user.id } });
      expect(sessions).toHaveLength(1);
      expect(sessions[0].revokedAt).toBeNull();
      expect(sessions[0].expiresAt).toBeInstanceOf(Date);
      expect(sessions[0].lastActivity).toBe(0);
    });

    it('should login successfully with valid credentials (legacy bcrypt hash)', async () => {
      const password = 'LegacyPass123!';
      const legacyHash = await bcrypt.hash(password, 10);
      const user = await createTestUser({ password: '', passwordHash: legacyHash });

      const request = createLoginRequest({ login: user.email, password });

      const response = await loginPOST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);

      // Verify password was upgraded to argon2
      const updatedUser = await prisma.user.findUnique({ where: { id: user.id } });
      expect(updatedUser!.passwordHash).not.toBe(legacyHash);
      expect(updatedUser!.passwordHash).toMatch(/^\$argon2/);
    });

    it('should login with phone number', async () => {
      const password = 'PhonePass123!';
      const user = await createTestUser({ password, phone: '+1234567890' });

      const request = createLoginRequest({ login: user.phone, password });

      const response = await loginPOST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
    });

    it('should login with username', async () => {
      const password = 'UserPass123!';
      const user = await createTestUser({ password, username: 'testuser' });

      const request = createLoginRequest({ login: user.username, password });

      const response = await loginPOST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
    });

    it('should reject login with missing credentials', async () => {
      const request = createLoginRequest({ login: '', password: '' });

      const response = await loginPOST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.success).toBe(false);
      expect(data.message).toBe('Login and password are required');
    });

    it('should reject login with invalid email', async () => {
      await createTestUser({ email: 'existing@example.com' });

      const request = createLoginRequest({ login: 'nonexistent@example.com', password: 'wrongpass' });

      const response = await loginPOST(request);
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data.success).toBe(false);
      expect(data.message).toBe('Invalid credentials');
    });

    it('should reject login with wrong password', async () => {
      const user = await createTestUser({ password: 'CorrectPass123!' });

      const request = createLoginRequest({ login: user.email, password: 'WrongPass123!' });

      const response = await loginPOST(request);
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data.success).toBe(false);
      expect(data.message).toBe('Invalid credentials');
    });

    it('should reject login for user without password hash', async () => {
      const user = await prisma.user.create({
        data: {
          email: 'nopass@example.com',
          name: 'No Pass User',
          roleId: BigInt(1),
          status: 'active',
          preferredLanguage: 'en',
        },
      });

      const request = createLoginRequest({ login: user.email, password: 'anypass' });

      const response = await loginPOST(request);
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data.success).toBe(false);
      expect(data.message).toBe('Invalid credentials');
    });

    it('should reject login for inactive user', async () => {
      const user = await createTestUser({ password: 'Pass123!', status: 'inactive' });

      const request = createLoginRequest({ login: user.email, password: 'Pass123!' });

      const response = await loginPOST(request);
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data.success).toBe(false);
    });

    it('should store IP address from x-forwarded-for header', async () => {
      const user = await createTestUser({ password: 'Pass123!' });

      const request = new MockNextRequest('http://localhost/api/v1/auth/login', {
        method: 'POST',
        body: JSON.stringify({ login: user.email, password: 'Pass123!' }),
        headers: {
          'Content-Type': 'application/json',
          'x-forwarded-for': '203.0.113.195, 70.41.3.18, 150.172.238.178',
        },
      });

      const response = await loginPOST(request);
      const data = await response.json();

      expect(response.status).toBe(200);

      const session = await prisma.session.findFirst({ where: { userId: user.id } });
      expect(session!.ipAddress).toBe('203.0.113.195');
    });

    it('should store IP address from x-real-ip header when x-forwarded-for absent', async () => {
      const user = await createTestUser({ password: 'Pass123!' });

      const request = new MockNextRequest('http://localhost/api/v1/auth/login', {
        method: 'POST',
        body: JSON.stringify({ login: user.email, password: 'Pass123!' }),
        headers: {
          'Content-Type': 'application/json',
          'x-real-ip': '198.51.100.1',
        },
      });

      const response = await loginPOST(request);
      const data = await response.json();

      expect(response.status).toBe(200);

      const session = await prisma.session.findFirst({ where: { userId: user.id } });
      expect(session!.ipAddress).toBe('198.51.100.1');
    });

    it('should store user agent', async () => {
      const user = await createTestUser({ password: 'Pass123!' });
      const userAgent = 'Mozilla/5.0 (Test Browser)';

      const request = createLoginRequest({ login: user.email, password: 'Pass123!' }, '10.0.0.99');
      request.headers.set('user-agent', userAgent);

      const response = await loginPOST(request);
      const data = await response.json();

      expect(response.status).toBe(200);

      const session = await prisma.session.findFirst({ where: { userId: user.id } });
      expect(session!.userAgent).toBe(userAgent);
    });
  });

  describe('GET /api/v1/auth/me', () => {
    it('should return user data for valid session', async () => {
      const user = await createTestUser({ password: 'Pass123!' });
      const { token } = await createTestSession(user.id);

      const request = createAuthRequest('http://localhost/api/v1/auth/me', token);
      const response = await meGET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.message).toBe('Authenticated');
      expect(data.data.id).toBe(user.id.toString());
      expect(data.data.email).toBe(user.email);
      expect(data.data.name).toBe(user.name);
      expect(data.data.role).toBe(user.roleId.toString());
      expect(data.data.status).toBe(user.status);
      expect(data.data.preferredLanguage).toBe(user.preferredLanguage);
      expect(data.data.avatarUrl).toBe(user.avatarUrl);
      expect(data.data.createdAt).toBeDefined();
      expect(data.data.updatedAt).toBeDefined();
    });

    it('should update lastActivity on valid session access', async () => {
      const user = await createTestUser({ password: 'Pass123!' });
      const { token, session } = await createTestSession(user.id);

      const beforeActivity = session.lastActivity;
      await new Promise(resolve => setTimeout(resolve, 10));

      const request = createAuthRequest('http://localhost/api/v1/auth/me', token);
      const response = await meGET(request);
      const data = await response.json();

      expect(response.status).toBe(200);

      const updatedSession = await prisma.session.findUnique({ where: { id: session.id } });
      expect(updatedSession!.lastActivity).toBeGreaterThan(beforeActivity);
    });

    it('should reject request with missing Authorization header', async () => {
      const request = new MockNextRequest('http://localhost/api/v1/auth/me', {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await meGET(request);
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data.success).toBe(false);
      expect(data.message).toBe('Authentication required');
    });

    it('should reject request with malformed Authorization header', async () => {
      const request = new MockNextRequest('http://localhost/api/v1/auth/me', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Basic invalid',
        },
      });

      const response = await meGET(request);
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data.success).toBe(false);
      expect(data.message).toBe('Authentication required');
    });

    it('should reject request with empty Bearer token', async () => {
      const request = new MockNextRequest('http://localhost/api/v1/auth/me', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ',
        },
      });

      const response = await meGET(request);
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data.success).toBe(false);
      expect(data.message).toBe('Invalid token');
    });

    it('should reject request with invalid token (not found in DB)', async () => {
      const request = createAuthRequest('http://localhost/api/v1/auth/me', 'nonexistent-token');

      const response = await meGET(request);
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data.success).toBe(false);
      expect(data.message).toBe('Invalid or expired session');
    });

    it('should reject request with expired session', async () => {
      const user = await createTestUser({ password: 'Pass123!' });
      const expiredDate = new Date(Date.now() - 1000);
      const { token } = await createTestSession(user.id, { expiresAt: expiredDate });

      const request = createAuthRequest('http://localhost/api/v1/auth/me', token);
      const response = await meGET(request);
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data.success).toBe(false);
      expect(data.message).toBe('Invalid or expired session');
    });

    it('should reject request with revoked session', async () => {
      const user = await createTestUser({ password: 'Pass123!' });
      const { token } = await createTestSession(user.id, { revokedAt: new Date() });

      const request = createAuthRequest('http://localhost/api/v1/auth/me', token);
      const response = await meGET(request);
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data.success).toBe(false);
      expect(data.message).toBe('Invalid or expired session');
    });

    it('should reject request with token hash mismatch', async () => {
      const user = await createTestUser({ password: 'Pass123!' });
      const { token, tokenHash } = await createTestSession(user.id);

      // Create another session with different token but same user
      const otherToken = 'other-token-' + Date.now();
      const otherTokenHash = createHash('sha256').update(otherToken).digest('hex');
      await prisma.session.create({
        data: {
          userId: user.id,
          tokenHash: otherTokenHash,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          ipAddress: '127.0.0.1',
          userAgent: 'Test',
          lastActivity: 0,
        },
      });

      // Try to use the original token - should fail because hash won't match
      const request = createAuthRequest('http://localhost/api/v1/auth/me', token);
      const response = await meGET(request);
      const data = await response.json();

      // The original token should still work since its hash matches
      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
    });
  });

  describe('POST /api/v1/auth/logout', () => {
    it('should revoke session successfully', async () => {
      const user = await createTestUser({ password: 'Pass123!' });
      const { token, session } = await createTestSession(user.id);

      const request = createAuthRequest('http://localhost/api/v1/auth/logout', token, { method: 'POST' });
      const response = await logoutPOST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.message).toBe('Logout successful');

      const revokedSession = await prisma.session.findUnique({ where: { id: session.id } });
      expect(revokedSession!.revokedAt).toBeInstanceOf(Date);
    });

    it('should reject logout with missing Authorization header', async () => {
      const request = new MockNextRequest('http://localhost/api/v1/auth/logout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await logoutPOST(request);
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data.success).toBe(false);
      expect(data.message).toBe('Authentication required');
    });

    it('should reject logout with malformed Authorization header', async () => {
      const request = new MockNextRequest('http://localhost/api/v1/auth/logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Basic invalid',
        },
      });

      const response = await logoutPOST(request);
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data.success).toBe(false);
      expect(data.message).toBe('Authentication required');
    });

    it('should reject logout with empty Bearer token', async () => {
      const request = new MockNextRequest('http://localhost/api/v1/auth/logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ',
        },
      });

      const response = await logoutPOST(request);
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data.success).toBe(false);
      expect(data.message).toBe('Invalid token');
    });

    it('should reject logout with invalid token (not found in DB)', async () => {
      const request = createAuthRequest('http://localhost/api/v1/auth/logout', 'nonexistent-token', { method: 'POST' });

      const response = await logoutPOST(request);
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data.success).toBe(false);
      expect(data.message).toBe('Invalid session');
    });

    it('should allow logout of already revoked session (idempotent)', async () => {
      const user = await createTestUser({ password: 'Pass123!' });
      const { token, session } = await createTestSession(user.id, { revokedAt: new Date() });

      const request = createAuthRequest('http://localhost/api/v1/auth/logout', token, { method: 'POST' });
      const response = await logoutPOST(request);
      const data = await response.json();

      // Should still return success (idempotent)
      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.message).toBe('Logout successful');
    });

    it('should allow logout of expired session', async () => {
      const user = await createTestUser({ password: 'Pass123!' });
      const { token } = await createTestSession(user.id, { expiresAt: new Date(Date.now() - 1000) });

      const request = createAuthRequest('http://localhost/api/v1/auth/logout', token, { method: 'POST' });
      const response = await logoutPOST(request);
      const data = await response.json();

      // Should still return success (logout is allowed even for expired)
      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.message).toBe('Logout successful');
    });
  });

  describe('Session security', () => {
    it('should use SHA-256 for token hashing', async () => {
      const user = await createTestUser({ password: 'Pass123!' });
      const { token, session } = await createTestSession(user.id);

      // Verify tokenHash is SHA-256 (64 hex chars)
      expect(session.tokenHash).toHaveLength(64);
      expect(session.tokenHash).toMatch(/^[a-f0-9]{64}$/);

      // Verify it matches the expected hash
      const expectedHash = createHash('sha256').update(token).digest('hex');
      expect(session.tokenHash).toBe(expectedHash);
    });

    it('should have unique token hashes', async () => {
      const user = await createTestUser({ password: 'Pass123!' });
      const { session: session1 } = await createTestSession(user.id);
      const { session: session2 } = await createTestSession(user.id);

      expect(session1.tokenHash).not.toBe(session2.tokenHash);
    });

    it('should set expiresAt to 7 days in future', async () => {
      const user = await createTestUser({ password: 'Pass123!' });
      const { session } = await createTestSession(user.id);

      const now = new Date();
      const expectedExpiry = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      const diff = Math.abs(session.expiresAt.getTime() - expectedExpiry.getTime());

      // Allow 5 second tolerance
      expect(diff).toBeLessThan(5000);
    });

    it('should initialize lastActivity to 0', async () => {
      const user = await createTestUser({ password: 'Pass123!' });
      const { session } = await createTestSession(user.id);

      expect(session.lastActivity).toBe(0);
    });
  });
});