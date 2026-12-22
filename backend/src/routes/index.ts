import { Router } from 'express';
import { publicRouter } from './public.routes.js';
import { authRouter } from './auth.routes.js';
import { githubRouter } from './github.routes.js';
import { careerRouter } from './career.routes.js';
import { adminRouter } from './admin.routes.js';
import { mediaAdminRouter, mediaFileRouter } from './media.routes.js';
import { asyncHandler, ok } from '../lib/http.js';
import { databaseHealthy } from '../lib/prisma.js';
import { env } from '../config/env.js';

export const router = Router();

router.get(
  '/health',
  asyncHandler(async (_req, res) => {
    const db = await databaseHealthy();
    res.status(db ? 200 : 200).json({
      success: true,
      data: {
        status: 'ok',
        uptime: Math.round(process.uptime()),
        database: db ? 'connected' : 'unavailable (seed mode)',
        environment: env.NODE_ENV,
        timestamp: new Date().toISOString(),
      },
    });
  }),
);

router.get('/', (_req, res) => {
  ok(res, {
    name: 'Portfolio API',
    version: '1.0.0',
    docs: '/api/v1/meta',
    endpoints: [
      'GET /health',
      'GET /meta',
      'GET /content',
      'GET /content/:collection',
      'GET /projects/:slug',
      'GET /posts/:slug',
      'GET /resume.json',
      'GET /resume.txt',
      'GET /resume.pdf?variant=resume|cv',
      'POST /contact',
      'POST /subscribe',
      'POST /analytics/events',
      'POST /auth/login',
      'POST /auth/refresh',
      'POST /auth/logout',
      'GET /auth/me',
      'POST /auth/bootstrap',
      'GET /github/profile',
      'GET /github/repos',
      'GET /github/analytics',
      'POST /github/sync',
      'GET /github/history',
      'POST /career/match',
      'POST /career/cover-letter',
      'GET /career/reports',
      'DELETE /career/reports/:id',
      'GET|POST /career/job-targets',
      'PATCH|DELETE /career/job-targets/:id',
      'POST /career/roadmap/from-gaps',
      'GET /files/*key',
      'GET|POST /admin/media',
      'DELETE /admin/media/:id',
      'GET /admin/overview',
      'GET|POST /admin/:resource',
      'PATCH|DELETE /admin/:resource/:id',
      'POST /admin/:resource/reorder',
      'GET /admin/messages/list',
      'PATCH /admin/messages/:id',
      'GET /admin/audit/list',
      'GET /admin/settings/list',
      'PUT /admin/settings/:key',
    ],
  });
});

router.use('/', publicRouter);
router.use('/', mediaFileRouter);
router.use('/auth', authRouter);
router.use('/github', githubRouter);
router.use('/career', careerRouter);
// Mounted before the generic /admin/:resource CRUD so "media" is not taken as a resource.
router.use('/admin/media', mediaAdminRouter);
router.use('/admin', adminRouter);
