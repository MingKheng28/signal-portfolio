import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler, created, noContent, ok, parse, routeParam } from '../lib/http.js';
import { badRequest, notFound } from '../lib/errors.js';
import { prisma, databaseHealthyCached } from '../lib/prisma.js';
import { requireAuth } from '../middleware/auth.js';
import { contentSource } from '../services/content.service.js';
import { getAnalytics } from './github.routes.js';
import { readingMinutes } from '../lib/reading.js';

export const adminRouter = Router();
adminRouter.use(requireAuth);

/** Resource registry: one generic, validated CRUD surface for every content type. */
const RESOURCES = {
  experience: {
    delegate: 'experience',
    schema: z
      .object({
        company: z.string().min(1),
        role: z.string().min(1),
        summary: z.string().default(''),
        location: z.string().default(''),
        startDate: z.coerce.date(),
        endDate: z.coerce.date().nullable().optional(),
        current: z.boolean().default(false),
        employment: z
          .enum(['FULL_TIME', 'PART_TIME', 'CONTRACT', 'FREELANCE', 'INTERNSHIP', 'EDUCATION'])
          .default('FULL_TIME'),
        remote: z.boolean().default(false),
        highlights: z.array(z.string()).default([]),
        metrics: z.array(z.any()).default([]),
        stack: z.array(z.string()).default([]),
        order: z.number().int().default(0),
        published: z.boolean().default(true),
        companyUrl: z.string().optional(),
      })
      .passthrough(),
  },
  education: {
    delegate: 'education',
    schema: z
      .object({
        institution: z.string().min(1),
        degree: z.string().min(1),
        field: z.string().default(''),
        startDate: z.coerce.date(),
        endDate: z.coerce.date().nullable().optional(),
        location: z.string().optional(),
        grade: z.string().optional(),
        highlights: z.array(z.string()).default([]),
        order: z.number().int().default(0),
      })
      .passthrough(),
  },
  skills: {
    delegate: 'skill',
    schema: z
      .object({
        name: z.string().min(1),
        slug: z.string().min(1),
        category: z.enum([
          'LANGUAGE',
          'BACKEND',
          'FRONTEND',
          'DATABASE',
          'DEVOPS',
          'TESTING',
          'SECURITY',
          'ARCHITECTURE',
          'TOOLING',
          'SOFT',
        ]),
        level: z.enum(['LEARNING', 'WORKING', 'ADVANCED', 'EXPERT']).default('WORKING'),
        proficiency: z.number().int().min(0).max(100).default(70),
        years: z.number().default(1),
        blurb: z.string().optional(),
        color: z.string().optional(),
        featured: z.boolean().default(false),
        evidence: z.array(z.string()).default([]),
        order: z.number().int().default(0),
      })
      .passthrough(),
  },
  projects: {
    delegate: 'project',
    schema: z
      .object({
        slug: z.string().min(1),
        title: z.string().min(1),
        tagline: z.string().default(''),
        description: z.string().default(''),
        role: z.string().default(''),
        status: z.enum(['SHIPPED', 'IN_PROGRESS', 'ARCHIVED', 'CONCEPT']).default('SHIPPED'),
        featured: z.boolean().default(false),
        repoUrl: z.string().optional(),
        liveUrl: z.string().optional(),
        caseStudyUrl: z.string().optional(),
        stack: z.array(z.string()).default([]),
        tags: z.array(z.string()).default([]),
        metrics: z.array(z.any()).default([]),
        highlights: z.array(z.string()).default([]),
        architecture: z.array(z.any()).default([]),
        problem: z.string().optional(),
        solution: z.string().optional(),
        impact: z.string().optional(),
        startDate: z.coerce.date().nullable().optional(),
        endDate: z.coerce.date().nullable().optional(),
        stars: z.number().int().default(0),
        forks: z.number().int().default(0),
        language: z.string().optional(),
        order: z.number().int().default(0),
        published: z.boolean().default(true),
      })
      .passthrough(),
  },
  posts: {
    delegate: 'post',
    schema: z
      .object({
        slug: z.string().min(1),
        title: z.string().min(1),
        excerpt: z.string().default(''),
        content: z.string().default(''),
        category: z.string().default('Engineering'),
        tags: z.array(z.string()).default([]),
        status: z.enum(['DRAFT', 'REVIEW', 'PUBLISHED', 'ARCHIVED']).default('DRAFT'),
        coverImage: z.string().optional(),
        publishedAt: z.coerce.date().nullable().optional(),
        seoTitle: z.string().optional(),
        seoDescription: z.string().optional(),
      })
      .passthrough(),
  },
  certifications: {
    delegate: 'certification',
    schema: z
      .object({
        name: z.string().min(1),
        issuer: z.string().min(1),
        issuedAt: z.coerce.date(),
        expiresAt: z.coerce.date().nullable().optional(),
        credentialId: z.string().optional(),
        credentialUrl: z.string().optional(),
        issuerUrl: z.string().optional(),
        badgeUrl: z.string().optional(),
        skills: z.array(z.string()).default([]),
        order: z.number().int().default(0),
      })
      .passthrough(),
  },
  roadmap: {
    delegate: 'roadmapItem',
    schema: z
      .object({
        title: z.string().min(1),
        description: z.string().default(''),
        quarter: z.string().default('2027 Q1'),
        status: z.enum(['PLANNED', 'IN_PROGRESS', 'DONE', 'PAUSED']).default('PLANNED'),
        progress: z.number().int().min(0).max(100).default(0),
        category: z.string().default('Engineering'),
        skills: z.array(z.string()).default([]),
        resources: z.array(z.any()).default([]),
        outcomes: z.array(z.string()).default([]),
        startDate: z.coerce.date().nullable().optional(),
        targetDate: z.coerce.date().nullable().optional(),
        order: z.number().int().default(0),
      })
      .passthrough(),
  },
  goals: {
    delegate: 'careerGoal',
    schema: z
      .object({
        title: z.string().min(1),
        description: z.string().default(''),
        horizon: z.enum(['SHORT_TERM', 'MID_TERM', 'LONG_TERM']).default('SHORT_TERM'),
        status: z.enum(['PLANNED', 'IN_PROGRESS', 'DONE', 'PAUSED']).default('PLANNED'),
        progress: z.number().int().min(0).max(100).default(0),
        targetDate: z.coerce.date().nullable().optional(),
        why: z.string().optional(),
        milestones: z.array(z.any()).default([]),
        metrics: z.array(z.any()).default([]),
        order: z.number().int().default(0),
      })
      .passthrough(),
  },
  contributions: {
    delegate: 'openSourceContribution',
    schema: z
      .object({
        repo: z.string().min(1),
        repoUrl: z.string().min(1),
        title: z.string().min(1),
        description: z.string().optional(),
        kind: z
          .enum(['PULL_REQUEST', 'ISSUE', 'REVIEW', 'DOCUMENTATION', 'MAINTAINER', 'TRANSLATION'])
          .default('PULL_REQUEST'),
        url: z.string().optional(),
        state: z.string().default('merged'),
        number: z.number().int().optional(),
        additions: z.number().int().default(0),
        deletions: z.number().int().default(0),
        language: z.string().optional(),
        mergedAt: z.coerce.date().nullable().optional(),
      })
      .passthrough(),
  },
  testimonials: {
    delegate: 'testimonial',
    schema: z
      .object({
        author: z.string().min(1),
        role: z.string().default(''),
        company: z.string().optional(),
        quote: z.string().min(1),
        relation: z.string().optional(),
        avatarUrl: z.string().optional(),
        url: z.string().optional(),
        featured: z.boolean().default(false),
        order: z.number().int().default(0),
      })
      .passthrough(),
  },
  socials: {
    delegate: 'socialLink',
    schema: z
      .object({
        platform: z.string().min(1),
        label: z.string().min(1),
        url: z.string().default(''),
        icon: z.string().default('link'),
        order: z.number().int().default(0),
        visible: z.boolean().default(true),
      })
      .passthrough(),
  },
} as const;

type ResourceName = keyof typeof RESOURCES;

function resource(name: string) {
  const entry = RESOURCES[name as ResourceName];
  if (!entry) throw notFound(`Unknown resource: ${name}`);
  return entry;
}

function delegate(name: ResourceName) {
  return (prisma as unknown as Record<string, any>)[RESOURCES[name].delegate];
}

/** Fields computed from others, so they can never drift (reading time follows the body). */
function withDerivedFields<T extends Record<string, unknown>>(name: string, payload: T): T {
  if (name === 'posts' && typeof payload.content === 'string')
    return { ...payload, readingMinutes: readingMinutes(payload.content) };
  return payload;
}

async function requireDb() {
  if (!(await databaseHealthyCached())) {
    throw badRequest(
      'No database connection. Start PostgreSQL (npm run docker:up) then run db:push and db:seed to enable editing.',
    );
  }
}

adminRouter.get(
  '/overview',
  asyncHandler(async (_req, res) => {
    const dbUp = await databaseHealthyCached();
    const analytics = await getAnalytics().catch(() => null);
    const base = {
      contentSource: await contentSource(),
      database: dbUp,
      github: analytics
        ? {
            username: analytics.username,
            repos: analytics.publicRepos,
            stars: analytics.totalStars,
            score: analytics.score.overall,
            source: analytics.source,
          }
        : null,
      counts: {
        projects: 0,
        posts: 0,
        experience: 0,
        skills: 0,
        messages: 0,
        unread: 0,
        reports: 0,
        subscribers: 0,
        roadmap: 0,
        goals: 0,
      },
      recentMessages: [] as unknown[],
      recentReports: [] as unknown[],
      traffic: { events: 0, visitors: 0, topPaths: [] as unknown[], daily: [] as unknown[] },
    };
    if (!dbUp) return ok(res, base);

    const [
      projects,
      posts,
      experience,
      skills,
      messages,
      unread,
      reports,
      subscribers,
      roadmap,
      goals,
      recentMessages,
      recentReports,
      events,
    ] = await Promise.all([
      prisma.project.count(),
      prisma.post.count(),
      prisma.experience.count(),
      prisma.skill.count(),
      prisma.contactMessage.count(),
      prisma.contactMessage.count({ where: { status: 'NEW' } }),
      prisma.matchReport.count(),
      prisma.subscriber.count(),
      prisma.roadmapItem.count(),
      prisma.careerGoal.count(),
      prisma.contactMessage.findMany({ orderBy: { createdAt: 'desc' }, take: 6 }),
      prisma.matchReport.findMany({ orderBy: { createdAt: 'desc' }, take: 6, include: { jobTarget: true } }),
      prisma.analyticsEvent.findMany({ orderBy: { createdAt: 'desc' }, take: 2000 }),
    ]);

    const visitors = new Set(events.map((e) => e.visitorId)).size;
    const pathCounts = new Map<string, number>();
    const dayCounts = new Map<string, number>();
    for (const e of events) {
      pathCounts.set(e.path, (pathCounts.get(e.path) ?? 0) + 1);
      const day = e.createdAt.toISOString().slice(0, 10);
      dayCounts.set(day, (dayCounts.get(day) ?? 0) + 1);
    }

    ok(res, {
      ...base,
      counts: { projects, posts, experience, skills, messages, unread, reports, subscribers, roadmap, goals },
      recentMessages,
      recentReports,
      traffic: {
        events: events.length,
        visitors,
        topPaths: [...pathCounts.entries()]
          .sort((a, b) => b[1] - a[1])
          .slice(0, 8)
          .map(([path, count]) => ({ path, count })),
        daily: [...dayCounts.entries()]
          .sort()
          .slice(-30)
          .map(([date, count]) => ({ date, count })),
      },
    });
  }),
);

adminRouter.get(
  '/:resource',
  asyncHandler(async (req, res) => {
    const name = routeParam(req, 'resource') as ResourceName;
    resource(name);
    await requireDb();
    const rows = await delegate(name)
      .findMany({ orderBy: { createdAt: 'desc' }, take: 500 })
      .catch(() => delegate(name).findMany({ take: 500 }));
    ok(res, rows);
  }),
);

adminRouter.post(
  '/:resource',
  asyncHandler(async (req, res) => {
    const name = routeParam(req, 'resource') as ResourceName;
    const entry = resource(name);
    await requireDb();
    const payload = withDerivedFields(name, parse(entry.schema, req.body));
    const row = await delegate(name).create({ data: payload });
    await prisma.auditLog
      .create({
        data: {
          userId: req.auth?.sub ?? null,
          action: 'CREATE',
          entity: entry.delegate,
          entityId: row.id,
          summary: `Created ${name} record`,
        },
      })
      .catch(() => undefined);
    created(res, row);
  }),
);

adminRouter.patch(
  '/:resource/:id',
  asyncHandler(async (req, res) => {
    const name = routeParam(req, 'resource') as ResourceName;
    const entry = resource(name);
    await requireDb();
    const payload = withDerivedFields(name, parse(entry.schema.partial(), req.body));
    const row = await delegate(name)
      .update({ where: { id: routeParam(req, 'id') }, data: payload })
      .catch(() => null);
    if (!row) throw notFound('Record not found');
    await prisma.auditLog
      .create({
        data: {
          userId: req.auth?.sub ?? null,
          action: 'UPDATE',
          entity: entry.delegate,
          entityId: row.id,
          summary: `Updated ${name} record`,
        },
      })
      .catch(() => undefined);
    ok(res, row);
  }),
);

adminRouter.delete(
  '/:resource/:id',
  asyncHandler(async (req, res) => {
    const name = routeParam(req, 'resource') as ResourceName;
    const entry = resource(name);
    await requireDb();
    const row = await delegate(name)
      .delete({ where: { id: routeParam(req, 'id') } })
      .catch(() => null);
    if (!row) throw notFound('Record not found');
    await prisma.auditLog
      .create({
        data: {
          userId: req.auth?.sub ?? null,
          action: 'DELETE',
          entity: entry.delegate,
          entityId: routeParam(req, 'id'),
          summary: `Deleted ${name} record`,
          metadata: row as never,
        },
      })
      .catch(() => undefined);
    noContent(res);
  }),
);

adminRouter.post(
  '/:resource/reorder',
  asyncHandler(async (req, res) => {
    const name = routeParam(req, 'resource') as ResourceName;
    resource(name);
    await requireDb();
    const { ids } = parse(z.object({ ids: z.array(z.string()).min(1) }), req.body);
    await Promise.all(
      ids.map((id: string, index: number) =>
        delegate(name).update({ where: { id }, data: { order: index + 1 } }),
      ),
    );
    ok(res, { reordered: ids.length });
  }),
);

adminRouter.get(
  '/messages/list',
  asyncHandler(async (req, res) => {
    await requireDb();
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const rows = await prisma.contactMessage.findMany({
      where: status ? { status: status as never } : undefined,
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
    ok(res, rows);
  }),
);

adminRouter.patch(
  '/messages/:id',
  asyncHandler(async (req, res) => {
    await requireDb();
    const { status } = parse(
      z.object({ status: z.enum(['NEW', 'READ', 'REPLIED', 'ARCHIVED', 'SPAM']) }),
      req.body,
    );
    const row = await prisma.contactMessage
      .update({
        where: { id: routeParam(req, 'id') },
        data: { status, repliedAt: status === 'REPLIED' ? new Date() : undefined },
      })
      .catch(() => null);
    if (!row) throw notFound('Message not found');
    ok(res, row);
  }),
);

adminRouter.get(
  '/audit/list',
  asyncHandler(async (_req, res) => {
    await requireDb();
    ok(
      res,
      await prisma.auditLog.findMany({
        orderBy: { createdAt: 'desc' },
        take: 100,
        include: { user: { select: { email: true, name: true } } },
      }),
    );
  }),
);

adminRouter.get(
  '/settings/list',
  asyncHandler(async (_req, res) => {
    await requireDb();
    ok(res, await prisma.siteSetting.findMany());
  }),
);

adminRouter.put(
  '/settings/:key',
  asyncHandler(async (req, res) => {
    await requireDb();
    const { value } = parse(z.object({ value: z.unknown() }), req.body);
    const row = await prisma.siteSetting.upsert({
      where: { key: routeParam(req, 'key') },
      create: { key: routeParam(req, 'key'), value: value as never },
      update: { value: value as never },
    });
    ok(res, row);
  }),
);
