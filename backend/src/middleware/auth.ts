import type { NextFunction, Request, Response } from 'express';
import { forbidden, unauthorized } from '../lib/errors.js';
import { verifyAccessToken, verifyClerkToken, type SessionClaims } from '../lib/tokens.js';
import { env } from '../config/env.js';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      auth?: SessionClaims;
    }
  }
}

function bearer(req: Request): string | null {
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) return header.slice(7).trim();
  const cookieToken = (req.cookies as Record<string, string> | undefined)?.signal_access;
  return cookieToken ?? null;
}

export async function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  const token = bearer(req);
  if (!token) return next();
  try {
    req.auth = await verifyAccessToken(token);
  } catch {
    try {
      req.auth = await verifyClerkToken(token);
    } catch {
      req.auth = undefined;
    }
  }
  next();
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const token = bearer(req);
  if (!token) return next(unauthorized());
  try {
    req.auth = await verifyAccessToken(token);
    return next();
  } catch {
    // Expired or signed with a rotated secret: say so, so the client knows to refresh.
    if (!env.clerkEnabled) return next(unauthorized('Session expired. Sign in again.'));
    try {
      req.auth = await verifyClerkToken(token);
      return next();
    } catch (err) {
      return next(err);
    }
  }
}

export function requireRole(...roles: string[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.auth) return next(unauthorized());
    if (!roles.includes(req.auth.role)) return next(forbidden());
    next();
  };
}
