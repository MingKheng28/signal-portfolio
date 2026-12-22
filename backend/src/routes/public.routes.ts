import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler, created, ok, parse, routeParam } from '../lib/http.js';
import { badRequest, notFound } from '../lib/errors.js';
import { readContent, contentSource } from '../services/content.service.js';
import { toJsonResume, toPlainText, toPdfBuffer, withoutMarks } from '../services/resume.service.js';
import { deliverContact } from '../services/mail.service.js';
import { prisma, databaseHealthyCached } from '../lib/prisma.js';
import { env } from '../config/env.js';
import { contactLimiter } from '../middleware/rate-limit.js';

export const publicRouter = Router();

publicRouter.get(
  '/content',
  asyncHandler(async (_req, res) => {
    const content = await readContent();
    ok(res, content, { source: await contentSource() });
  }),
);

const COLLECTIONS = [
  'profile',
  'socials',
  'stats',
  'experience',
  'education',
  'skills',
  'projects',
  'posts',
  'certifications',
  'roadmap',
  'goals',
  'contributions',
  'testimonials',
  'github',
  'resume',
] as const;

publicRouter.get(
  '/content/:collection',
  asyncHandler(async (req, res) => {
    const name = routeParam(req, 'collection') as (typeof COLLECTIONS)[number];
    if (!COLLECTIONS.includes(name)) throw notFound(`Unknown collection: ${name}`);
    const content = await readContent();
    ok(res, content[name], { source: await contentSource() });
  }),
);

publicRouter.get(
  '/projects/:slug',
  asyncHandler(async (req, res) => {
    const content = await readContent();
    const project = (content.projects as Record<string, any>[]).find(
      (p) => p.slug === routeParam(req, 'slug'),
    );
    if (!project) throw notFound('Project not found');
    ok(res, project);
  }),
);

publicRouter.get(
  '/posts/:slug',
  asyncHandler(async (req, res) => {
    const content = await readContent();
    const post = (content.posts as Record<string, any>[]).find((p) => p.slug === routeParam(req, 'slug'));
    if (!post) throw notFound('Post not found');
    if (await databaseHealthyCached()) {
      await prisma.post
        .updateMany({ where: { slug: routeParam(req, 'slug') }, data: { views: { increment: 1 } } })
        .catch(() => undefined);
    }
    ok(res, post);
  }),
);

publicRouter.get(
  '/resume.json',
  asyncHandler(async (_req, res) => {
    const content = await readContent();
    res.type('application/json').send(JSON.stringify(toJsonResume(content), null, 2));
  }),
);

publicRouter.get(
  '/resume.txt',
  asyncHandler(async (_req, res) => {
    const content = await readContent();
    res.type('text/plain; charset=utf-8').send(toPlainText(content));
  }),
);

publicRouter.get(
  '/resume.pdf',
  asyncHandler(async (req, res) => {
    const variant = req.query.variant === 'cv' ? 'cv' : 'resume';
    const content = await readContent();
    const buffer = await toPdfBuffer(content, variant);
    res
      .type('application/pdf')
      .setHeader(
        'Content-Disposition',
        `attachment; filename="${withoutMarks(content.profile.fullName).replace(/\s+/g, '-')}-${variant}.pdf"`,
      )
      .send(buffer);
  }),
);

const contactSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  company: z.string().max(160).optional().or(z.literal('')),
  subject: z.string().min(3).max(180),
  message: z.string().min(10).max(5000),
  intent: z.enum(['opportunity', 'freelance', 'collaboration', 'question']).default('opportunity'),
  budget: z.string().max(80).optional().or(z.literal('')),
  timeline: z.string().max(80).optional().or(z.literal('')),
  website: z.string().max(200).optional(),
});

publicRouter.post(
  '/contact',
  contactLimiter,
  asyncHandler(async (req, res) => {
    const payload = parse(contactSchema, req.body);
    // Honeypot: bots fill the hidden field, humans never see it.
    if (payload.website) return ok(res, { accepted: true, delivered: false });

    const delivery = await deliverContact({
      name: payload.name,
      email: payload.email,
      subject: payload.subject,
      message: payload.message,
      company: payload.company || undefined,
      intent: payload.intent,
    });

    let stored = false;
    if (await databaseHealthyCached()) {
      await prisma.contactMessage
        .create({
          data: {
            name: payload.name,
            email: payload.email,
            company: payload.company || null,
            subject: payload.subject,
            message: payload.message,
            intent: payload.intent,
            budget: payload.budget || null,
            timeline: payload.timeline || null,
            ip: req.ip ?? null,
            userAgent: req.headers['user-agent'] ?? null,
            referrer: req.headers.referer ?? null,
          },
        })
        .then(() => {
          stored = true;
        })
        .catch(() => undefined);
    }

    created(res, { accepted: true, delivered: delivery.delivered, provider: delivery.provider, stored });
  }),
);

const subscribeSchema = z.object({
  email: z.string().email(),
  name: z.string().max(120).optional(),
  source: z.string().max(80).optional(),
});

publicRouter.post(
  '/subscribe',
  asyncHandler(async (req, res) => {
    const payload = parse(subscribeSchema, req.body);
    if (!(await databaseHealthyCached())) throw badRequest('Subscriptions need a database connection');
    const subscriber = await prisma.subscriber.upsert({
      where: { email: payload.email },
      create: { email: payload.email, name: payload.name ?? null, source: payload.source ?? 'site' },
      update: { name: payload.name ?? undefined },
    });
    created(res, { id: subscriber.id, email: subscriber.email });
  }),
);

const eventSchema = z.object({
  type: z.string().min(1).max(60),
  path: z.string().min(1).max(300),
  sessionId: z.string().min(4).max(80),
  visitorId: z.string().min(4).max(80),
  referrer: z.string().max(400).optional(),
  device: z.string().max(40).optional(),
  browser: z.string().max(40).optional(),
  duration: z.number().int().min(0).max(86_400).optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

publicRouter.post(
  '/analytics/events',
  asyncHandler(async (req, res) => {
    const payload = parse(eventSchema, req.body);
    if (!(await databaseHealthyCached())) return ok(res, { accepted: true, stored: false });
    await prisma.analyticsEvent.create({
      data: {
        type: payload.type,
        path: payload.path,
        sessionId: payload.sessionId,
        visitorId: payload.visitorId,
        referrer: payload.referrer ?? null,
        device: payload.device ?? null,
        browser: payload.browser ?? null,
        duration: payload.duration ?? 0,
        metadata: (payload.metadata ?? undefined) as never,
      },
    });
    ok(res, { accepted: true, stored: true });
  }),
);

publicRouter.get(
  '/meta',
  asyncHandler(async (_req, res) => {
    ok(res, {
      name: 'Portfolio API',
      version: '1.0.0',
      contentSource: await contentSource(),
      features: {
        database: await databaseHealthyCached(),
        githubToken: env.githubTokenEnabled,
        ai: env.aiEnabled,
        clerk: env.clerkEnabled,
        mail: env.MAIL_PROVIDER,
      },
    });
  }),
);
