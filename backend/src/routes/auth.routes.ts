import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { createHash, randomUUID } from 'node:crypto';
import { z } from 'zod';
import { DEFAULT_ADMIN_PASSWORD, env } from '../config/env.js';
import { asyncHandler, created, ok, parse } from '../lib/http.js';
import { conflict, unauthorized } from '../lib/errors.js';
import { prisma, databaseHealthyCached } from '../lib/prisma.js';
import {
  accessTtlSeconds,
  refreshTtlSeconds,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../lib/tokens.js';
import { requireAuth } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rate-limit.js';
import { logger } from '../lib/logger.js';

export const authRouter = Router();

const hash = (value: string) => createHash('sha256').update(value).digest('hex');

const loginSchema = z.object({ email: z.string().email(), password: z.string().min(6).max(200) });

async function issueSession(
  user: { id: string; email: string; role: string; name: string },
  req: { ip?: string; headers: Record<string, unknown> },
) {
  const accessToken = await signAccessToken({
    sub: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
  });
  const refreshToken = await signRefreshToken(user.id);

  if (await databaseHealthyCached()) {
    await prisma.refreshToken
      .create({
        data: {
          tokenHash: hash(refreshToken),
          userId: user.id,
          userAgent: String(req.headers['user-agent'] ?? '').slice(0, 250),
          ip: req.ip ?? null,
          expiresAt: new Date(Date.now() + refreshTtlSeconds() * 1000),
        },
      })
      .catch((err) => logger.warn({ err }, 'Could not persist refresh token'));
    await prisma.user
      .update({ where: { id: user.id }, data: { lastLoginAt: new Date() } })
      .catch(() => undefined);
  }

  return { accessToken, refreshToken, expiresIn: accessTtlSeconds() };
}

function setRefreshCookie(res: Parameters<typeof ok>[0], token: string) {
  res.cookie('signal_refresh', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.isProd,
    maxAge: refreshTtlSeconds() * 1000,
    path: '/',
  });
}

authRouter.post(
  '/login',
  authLimiter,
  asyncHandler(async (req, res) => {
    const { email, password } = parse(loginSchema, req.body);
    // The default is public (it shipped in the README), so it never opens production,
    // even for an account that was seeded with it before the password was rotated.
    if (env.isProd && password === DEFAULT_ADMIN_PASSWORD) {
      logger.warn({ email }, 'Login refused: default admin password used in production');
      throw unauthorized('Invalid email or password');
    }
    const dbUp = await databaseHealthyCached();

    if (dbUp) {
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user?.passwordHash || !(await bcrypt.compare(password, user.passwordHash))) {
        throw unauthorized('Invalid email or password');
      }
      const session = await issueSession(user, req);
      setRefreshCookie(res, session.refreshToken);
      await prisma.auditLog
        .create({
          data: {
            userId: user.id,
            action: 'LOGIN',
            entity: 'User',
            entityId: user.id,
            summary: `${user.email} signed in`,
            ip: req.ip ?? null,
          },
        })
        .catch(() => undefined);
      return ok(res, {
        user: { id: user.id, email: user.email, name: user.name, role: user.role },
        ...session,
      });
    }

    // Database-free fallback: the seeded owner credentials still open the dashboard.
    if (email.toLowerCase() !== env.ADMIN_EMAIL.toLowerCase() || password !== env.ADMIN_PASSWORD) {
      throw unauthorized('Invalid email or password');
    }
    const session = await issueSession(
      { id: 'owner-local', email: env.ADMIN_EMAIL, role: 'OWNER', name: env.ADMIN_NAME },
      req,
    );
    setRefreshCookie(res, session.refreshToken);
    ok(res, {
      user: { id: 'owner-local', email: env.ADMIN_EMAIL, name: env.ADMIN_NAME, role: 'OWNER' },
      ...session,
      mode: 'local',
    });
  }),
);

authRouter.post(
  '/refresh',
  asyncHandler(async (req, res) => {
    const token =
      (req.cookies as Record<string, string> | undefined)?.signal_refresh ?? req.body?.refreshToken;
    if (!token) throw unauthorized('Missing refresh token');
    const subject = await verifyRefreshToken(token);

    if (await databaseHealthyCached()) {
      const stored = await prisma.refreshToken.findUnique({ where: { tokenHash: hash(token) } });
      if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
        // Reuse of a rotated token: revoke the whole family for this user.
        if (stored?.revokedAt) {
          await prisma.refreshToken.updateMany({
            where: { userId: subject, revokedAt: null },
            data: { revokedAt: new Date() },
          });
          logger.warn({ subject }, 'Refresh token reuse detected — family revoked');
        }
        throw unauthorized('Refresh token is no longer valid');
      }
      await prisma.refreshToken.update({ where: { id: stored.id }, data: { revokedAt: new Date() } });
      const user = await prisma.user.findUnique({ where: { id: subject } });
      if (!user) throw unauthorized();
      const session = await issueSession(user, req);
      setRefreshCookie(res, session.refreshToken);
      return ok(res, session);
    }

    const session = await issueSession(
      { id: subject, email: env.ADMIN_EMAIL, role: 'OWNER', name: env.ADMIN_NAME },
      req,
    );
    setRefreshCookie(res, session.refreshToken);
    ok(res, session);
  }),
);

authRouter.post(
  '/logout',
  asyncHandler(async (req, res) => {
    const token = (req.cookies as Record<string, string> | undefined)?.signal_refresh;
    if (token && (await databaseHealthyCached())) {
      await prisma.refreshToken
        .updateMany({ where: { tokenHash: hash(token) }, data: { revokedAt: new Date() } })
        .catch(() => undefined);
    }
    res.clearCookie('signal_refresh', { path: '/' });
    ok(res, { loggedOut: true });
  }),
);

authRouter.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    ok(res, { user: req.auth });
  }),
);

authRouter.post(
  '/bootstrap',
  authLimiter,
  asyncHandler(async (req, res) => {
    if (!(await databaseHealthyCached())) throw conflict('Database required to bootstrap an account');
    const count = await prisma.user.count();
    if (count > 0) throw conflict('An account already exists — sign in instead');
    const { email, password } = parse(loginSchema, req.body);
    const user = await prisma.user.create({
      data: { email, name: env.ADMIN_NAME, passwordHash: await bcrypt.hash(password, 12), role: 'OWNER' },
    });
    const session = await issueSession(user, req);
    setRefreshCookie(res, session.refreshToken);
    created(res, { user: { id: user.id, email: user.email, name: user.name, role: user.role }, ...session });
  }),
);

authRouter.get(
  '/session-id',
  asyncHandler(async (_req, res) => {
    ok(res, { sessionId: randomUUID() });
  }),
);
