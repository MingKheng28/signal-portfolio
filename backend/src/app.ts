import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import { pinoHttp } from 'pino-http';
import { env } from './config/env.js';
import { logger } from './lib/logger.js';
import { errorHandler, notFoundHandler } from './lib/http.js';
import { globalLimiter } from './middleware/rate-limit.js';
import { optionalAuth } from './middleware/auth.js';
import { router } from './routes/index.js';

export function createApp() {
  const app = express();

  if (env.TRUST_PROXY) app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || env.corsOrigins.includes(origin) || env.corsOrigins.includes('*'))
          return callback(null, true);
        callback(new Error(`Origin ${origin} is not allowed by CORS`));
      },
      credentials: true,
    }),
  );
  app.use(compression());
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));
  app.use(cookieParser());
  if (!env.isTest)
    app.use(pinoHttp({ logger, autoLogging: { ignore: (req) => req.url?.includes('/health') ?? false } }));

  app.use(env.API_PREFIX, globalLimiter, optionalAuth, router);

  app.get('/', (_req, res) => {
    res.json({ service: 'signal-api', docs: `${env.API_PREFIX}`, health: `${env.API_PREFIX}/health` });
  });

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

/** Vercel serves this default export; server.ts adds the port and the cron job for long-running hosts. */
export default createApp();
