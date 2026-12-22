import 'dotenv/config';
import { z } from 'zod';

const bool = (fallback: boolean) =>
  z
    .string()
    .optional()
    .transform((v) => (v === undefined || v === '' ? fallback : v === 'true' || v === '1'));

const int = (fallback: number) =>
  z
    .string()
    .optional()
    .transform((v) => {
      const n = Number(v);
      return Number.isFinite(n) && v !== '' && v !== undefined ? n : fallback;
    });

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: int(4000),
  API_PREFIX: z.string().default('/api/v1'),
  LOG_LEVEL: z.string().default('info'),
  CORS_ORIGINS: z.string().default('http://localhost:3000'),
  TRUST_PROXY: bool(false),

  DATABASE_URL: z.string().default('postgresql://signal:signal@localhost:5432/signal?schema=public'),
  DB_SSL: bool(false),

  JWT_ACCESS_SECRET: z.string().default('dev-only-access-secret-please-rotate-32ch'),
  JWT_REFRESH_SECRET: z.string().default('dev-only-refresh-secret-please-rotate-32ch'),
  JWT_ACCESS_TTL: z.string().default('15m'),
  JWT_REFRESH_TTL: z.string().default('30d'),
  JWT_ISSUER: z.string().default('signal-portfolio'),
  JWT_AUDIENCE: z.string().default('signal-web'),

  ADMIN_EMAIL: z.string().default('admin@signal.local'),
  // Local development default only; production refuses it (see productionSecretProblems).
  ADMIN_PASSWORD: z.string().default('ChangeMe!2026'),
  ADMIN_NAME: z.string().default('Portfolio Owner'),

  CLERK_SECRET_KEY: z.string().default(''),
  CLERK_JWKS_URL: z.string().default(''),

  GITHUB_USERNAME: z.string().default('MingKheng28'),
  GITHUB_TOKEN: z.string().default(''),
  GITHUB_API_BASE: z.string().default('https://api.github.com'),
  GITHUB_CACHE_TTL_SECONDS: int(900),
  GITHUB_SYNC_CRON: z.string().default('0 */6 * * *'),

  AI_PROVIDER: z.string().default('openai'),
  AI_BASE_URL: z.string().default('https://api.openai.com/v1'),
  AI_API_KEY: z.string().default(''),
  AI_MODEL: z.string().default('gpt-4o-mini'),
  AI_MAX_TOKENS: int(1600),
  AI_TEMPERATURE: z
    .string()
    .optional()
    .transform((v) => Number(v ?? 0.2)),
  AI_FALLBACK_LOCAL: bool(true),

  MAIL_PROVIDER: z.enum(['console', 'resend', 'smtp']).default('console'),
  RESEND_API_KEY: z.string().default(''),
  MAIL_FROM: z.string().default('Portfolio <noreply@signal.local>'),
  MAIL_TO: z.string().default(''),
  SMTP_HOST: z.string().default(''),
  SMTP_PORT: int(587),
  SMTP_SECURE: bool(false),
  SMTP_USER: z.string().default(''),
  SMTP_PASSWORD: z.string().default(''),
  CONTACT_WEBHOOK_URL: z.string().default(''),

  RATE_LIMIT_WINDOW_MS: int(60_000),
  RATE_LIMIT_MAX: int(120),
  CONTACT_RATE_LIMIT_MAX: int(5),

  STORAGE_DRIVER: z.enum(['local', 's3']).default('local'),
  UPLOAD_DIR: z.string().default('./uploads'),
  MAX_UPLOAD_MB: int(10),
  // S3-compatible object storage (Neon, R2, MinIO, AWS). Used when STORAGE_DRIVER=s3.
  S3_ENDPOINT: z.string().default(''),
  S3_REGION: z.string().default('auto'),
  S3_BUCKET: z.string().default(''),
  S3_ACCESS_KEY_ID: z.string().default(''),
  S3_SECRET_ACCESS_KEY: z.string().default(''),
  // Set only for a publicly readable bucket/CDN; otherwise files are served through the API.
  S3_PUBLIC_BASE_URL: z.string().default(''),
  S3_FORCE_PATH_STYLE: bool(true),

  ANALYTICS_SALT: z.string().default('dev-analytics-salt'),
  SANITY_API_TOKEN: z.string().default(''),
  SANITY_WEBHOOK_SECRET: z.string().default(''),
  SLACK_WEBHOOK_URL: z.string().default(''),
  DISCORD_WEBHOOK_URL: z.string().default(''),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration', parsed.error.flatten().fieldErrors);
  throw new Error('Environment validation failed — check your .env against .env.example');
}

const raw = parsed.data;

/** Published in the repo history, so it must never work in production. */
export const DEFAULT_ADMIN_PASSWORD = 'ChangeMe!2026';

/** Values anyone can read in this repository: refuse to serve production with them. */
export function productionSecretProblems(values: typeof raw): string[] {
  const problems: string[] = [];
  const weakSecret = (v: string) => v.length < 32 || /^(change[-_]?me|dev[-_]only)/i.test(v);
  if (weakSecret(values.JWT_ACCESS_SECRET)) problems.push('JWT_ACCESS_SECRET');
  if (weakSecret(values.JWT_REFRESH_SECRET)) problems.push('JWT_REFRESH_SECRET');
  if (values.JWT_ACCESS_SECRET === values.JWT_REFRESH_SECRET) problems.push('JWT secrets must differ');
  if (values.ADMIN_PASSWORD === DEFAULT_ADMIN_PASSWORD || values.ADMIN_PASSWORD.length < 12)
    problems.push('ADMIN_PASSWORD');
  if (/^(change[-_]?me|dev[-_])/i.test(values.ANALYTICS_SALT) || values.ANALYTICS_SALT.length < 16)
    problems.push('ANALYTICS_SALT');
  return problems;
}

if (raw.NODE_ENV === 'production') {
  const problems = productionSecretProblems(raw);
  if (problems.length) {
    throw new Error(
      `Refusing to start in production with default or weak secrets: ${problems.join(', ')}. ` +
        'Generate new values (e.g. `openssl rand -base64 48`) and set them in the deployment environment.',
    );
  }
}

export const env = {
  ...raw,
  isProd: raw.NODE_ENV === 'production',
  isTest: raw.NODE_ENV === 'test',
  corsOrigins: raw.CORS_ORIGINS.split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  clerkEnabled: raw.CLERK_SECRET_KEY.length > 0,
  aiEnabled: raw.AI_API_KEY.length > 0,
  githubTokenEnabled: raw.GITHUB_TOKEN.length > 0,
} as const;

export type Env = typeof env;
