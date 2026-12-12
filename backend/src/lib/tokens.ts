import { SignJWT, jwtVerify, createRemoteJWKSet, type JWTPayload } from 'jose';
import { env } from '../config/env.js';
import { unauthorized } from './errors.js';

const accessKey = new TextEncoder().encode(env.JWT_ACCESS_SECRET);
const refreshKey = new TextEncoder().encode(env.JWT_REFRESH_SECRET);

export interface SessionClaims extends JWTPayload {
  sub: string;
  email: string;
  role: string;
  name: string;
}

function ttlToSeconds(ttl: string): number {
  const match = /^(\d+)([smhd])$/.exec(ttl.trim());
  if (!match) return 900;
  const value = Number(match[1]);
  const unit = match[2];
  const factor = unit === 's' ? 1 : unit === 'm' ? 60 : unit === 'h' ? 3600 : 86400;
  return value * factor;
}

export async function signAccessToken(claims: Omit<SessionClaims, 'iss' | 'aud'>): Promise<string> {
  return new SignJWT({ ...claims })
    .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
    .setIssuedAt()
    .setIssuer(env.JWT_ISSUER)
    .setAudience(env.JWT_AUDIENCE)
    .setExpirationTime(env.JWT_ACCESS_TTL)
    .sign(accessKey);
}

export async function signRefreshToken(subject: string): Promise<string> {
  return new SignJWT({ kind: 'refresh' })
    .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
    .setSubject(subject)
    .setIssuedAt()
    .setIssuer(env.JWT_ISSUER)
    .setExpirationTime(env.JWT_REFRESH_TTL)
    .sign(refreshKey);
}

export async function verifyAccessToken(token: string): Promise<SessionClaims> {
  try {
    const { payload } = await jwtVerify(token, accessKey, {
      issuer: env.JWT_ISSUER,
      audience: env.JWT_AUDIENCE,
    });
    return payload as SessionClaims;
  } catch {
    throw unauthorized('Invalid or expired access token');
  }
}

export async function verifyRefreshToken(token: string): Promise<string> {
  try {
    const { payload } = await jwtVerify(token, refreshKey, { issuer: env.JWT_ISSUER });
    if (!payload.sub) throw new Error('missing subject');
    return payload.sub;
  } catch {
    throw unauthorized('Invalid or expired refresh token');
  }
}

export const refreshTtlSeconds = () => ttlToSeconds(env.JWT_REFRESH_TTL);
export const accessTtlSeconds = () => ttlToSeconds(env.JWT_ACCESS_TTL);

let clerkJwks: ReturnType<typeof createRemoteJWKSet> | null = null;

/**
 * Verifies a Clerk session token against the instance JWKS. Enabled only when
 * CLERK_SECRET_KEY is configured, so local credentials remain the default path.
 */
export async function verifyClerkToken(token: string): Promise<SessionClaims> {
  if (!env.clerkEnabled) throw unauthorized('Clerk is not configured on this server');
  const jwksUrl = env.CLERK_JWKS_URL || `https://api.clerk.com/v1/jwks`;
  clerkJwks ??= createRemoteJWKSet(new URL(jwksUrl), {
    headers: { Authorization: `Bearer ${env.CLERK_SECRET_KEY}` },
  });
  try {
    const { payload } = await jwtVerify(token, clerkJwks, { algorithms: ['RS256'] });
    if (!payload.sub) throw new Error('missing subject');
    return {
      sub: payload.sub,
      email: String(payload.email ?? ''),
      role: 'OWNER',
      name: String(payload.name ?? payload.sub),
    };
  } catch {
    throw unauthorized('Invalid Clerk session token');
  }
}
