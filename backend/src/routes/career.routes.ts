import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler, created, noContent, ok, parse, routeParam } from '../lib/http.js';
import { badRequest, notFound } from '../lib/errors.js';
import { prisma, databaseHealthyCached } from '../lib/prisma.js';
import { readContent } from '../services/content.service.js';
import { buildProfileCorpus, matchProfile } from '../services/matcher.service.js';
import { enhanceMatch } from '../services/ai.service.js';
import { toPlainText } from '../services/resume.service.js';
import { requireAuth } from '../middleware/auth.js';

export const careerRouter = Router();

const matchSchema = z.object({
  jobDescription: z.string().min(40, 'Paste at least a few lines of the job description').max(20_000),
  label: z.string().max(160).optional(),
  company: z.string().max(160).optional(),
  role: z.string().max(160).optional(),
  url: z.string().url().optional().or(z.literal('')),
  save: z.boolean().optional(),
  useAi: z.boolean().optional(),
});

careerRouter.post(
  '/match',
  // Owner-only: these run the matcher and, when configured, a paid AI model.
  requireAuth,
  asyncHandler(async (req, res) => {
    const payload = parse(matchSchema, req.body);
    const content = await readContent();
    const corpus = buildProfileCorpus({
      skills: content.skills as never,
      projects: content.projects as never,
      experience: content.experience as never,
      posts: content.posts as never,
      certifications: content.certifications as never,
      summary: String((content.profile as Record<string, unknown>).summary ?? ''),
    });
    const resumeText = toPlainText(content);
    let result = matchProfile(payload.jobDescription, corpus, resumeText);
    if (payload.useAi !== false) {
      result = await enhanceMatch(
        result,
        payload.jobDescription,
        String((content.profile as Record<string, unknown>).summary ?? ''),
      );
    }

    let reportId: string | null = null;
    if (payload.save && (await databaseHealthyCached())) {
      const target = await prisma.jobTarget.create({
        data: {
          company: payload.company ?? 'Unknown company',
          role: payload.role ?? result.seniority,
          url: payload.url || null,
          description: payload.jobDescription,
          keywords: result.matched.map((m) => m.term) as never,
          requirements: result.gaps.map((g) => g.term) as never,
          seniority: result.seniority,
          status: 'PUBLISHED',
        },
      });
      const report = await prisma.matchReport.create({
        data: {
          jobTargetId: target.id,
          label: payload.label ?? `${target.company} — ${target.role}`,
          score: result.score,
          verdict: result.verdict,
          matched: result.matched as never,
          gaps: result.gaps as never,
          strengths: result.strengths as never,
          suggestions: result.suggestions as never,
          tailoredBullets: result.tailoredBullets as never,
          coverLetter: result.coverLetter ?? null,
          atsChecks: result.atsChecks as never,
          engine: result.engine,
        },
      });
      reportId = report.id;
    }

    ok(res, { ...result, reportId, resumeText });
  }),
);

careerRouter.post(
  '/cover-letter',
  // Owner-only: these run the matcher and, when configured, a paid AI model.
  requireAuth,
  asyncHandler(async (req, res) => {
    const payload = parse(matchSchema.pick({ jobDescription: true, company: true, role: true }), req.body);
    const content = await readContent();
    const corpus = buildProfileCorpus({
      skills: content.skills as never,
      projects: content.projects as never,
      experience: content.experience as never,
      summary: String((content.profile as Record<string, unknown>).summary ?? ''),
    });
    const result = matchProfile(payload.jobDescription, corpus, toPlainText(content));
    const enhanced = await enhanceMatch(
      result,
      payload.jobDescription,
      String((content.profile as Record<string, unknown>).summary ?? ''),
    );
    const name = String((content.profile as Record<string, unknown>).fullName);
    const letter =
      enhanced.coverLetter ??
      [
        'Dear Hiring Team,',
        '',
        `I am writing about the ${payload.role ?? 'engineering'} role${payload.company ? ` at ${payload.company}` : ''}. The overlap with my work is concrete: ${
          result.matched
            .slice(0, 5)
            .map((m) => m.term)
            .join(', ') || 'backend systems and data'
        }.`,
        '',
        String((content.profile as Record<string, unknown>).summary),
        '',
        'I would welcome a conversation about which of your current problems I could own first.',
        '',
        'Kind regards,',
        name,
      ].join('\n');
    ok(res, { coverLetter: letter, matched: result.matched.slice(0, 8), score: result.score });
  }),
);

careerRouter.get(
  '/reports',
  requireAuth,
  asyncHandler(async (_req, res) => {
    if (!(await databaseHealthyCached())) return ok(res, []);
    const reports = await prisma.matchReport.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: { jobTarget: true },
    });
    ok(res, reports);
  }),
);

careerRouter.delete(
  '/reports/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    if (!(await databaseHealthyCached())) throw badRequest('Database required');
    await prisma.matchReport.delete({ where: { id: routeParam(req, 'id') } }).catch(() => {
      throw notFound('Report not found');
    });
    noContent(res);
  }),
);

const jobTargetSchema = z.object({
  company: z.string().min(1).max(160),
  role: z.string().min(1).max(160),
  location: z.string().max(160).optional(),
  url: z.string().url().optional().or(z.literal('')),
  salaryRange: z.string().max(120).optional(),
  description: z.string().min(20).max(20_000),
  notes: z.string().max(4000).optional(),
  status: z.enum(['DRAFT', 'REVIEW', 'PUBLISHED', 'ARCHIVED']).optional(),
});

careerRouter.get(
  '/job-targets',
  requireAuth,
  asyncHandler(async (_req, res) => {
    if (!(await databaseHealthyCached())) return ok(res, []);
    ok(
      res,
      await prisma.jobTarget.findMany({ orderBy: { createdAt: 'desc' }, include: { matchReports: true } }),
    );
  }),
);

careerRouter.post(
  '/job-targets',
  requireAuth,
  asyncHandler(async (req, res) => {
    if (!(await databaseHealthyCached())) throw badRequest('Database required');
    const payload = parse(jobTargetSchema, req.body);
    const target = await prisma.jobTarget.create({ data: { ...payload, url: payload.url || null } });
    created(res, target);
  }),
);

careerRouter.patch(
  '/job-targets/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    if (!(await databaseHealthyCached())) throw badRequest('Database required');
    const payload = parse(jobTargetSchema.partial(), req.body);
    const target = await prisma.jobTarget
      .update({ where: { id: routeParam(req, 'id') }, data: payload })
      .catch(() => null);
    if (!target) throw notFound('Job target not found');
    ok(res, target);
  }),
);

careerRouter.delete(
  '/job-targets/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    if (!(await databaseHealthyCached())) throw badRequest('Database required');
    await prisma.jobTarget.delete({ where: { id: routeParam(req, 'id') } }).catch(() => {
      throw notFound('Job target not found');
    });
    noContent(res);
  }),
);

careerRouter.post(
  '/roadmap/from-gaps',
  requireAuth,
  asyncHandler(async (req, res) => {
    const payload = parse(matchSchema.pick({ jobDescription: true }), req.body);
    const content = await readContent();
    const corpus = buildProfileCorpus({
      skills: content.skills as never,
      projects: content.projects as never,
      experience: content.experience as never,
      summary: String((content.profile as Record<string, unknown>).summary ?? ''),
    });
    const result = matchProfile(payload.jobDescription, corpus, toPlainText(content));
    if (!(await databaseHealthyCached()))
      return ok(res, { created: 0, items: result.roadmap, persisted: false });

    const existing = await prisma.roadmapItem.count();
    const items = await Promise.all(
      result.roadmap.map((item, index) =>
        prisma.roadmapItem.create({
          data: {
            title: item.title,
            description: item.description,
            quarter: item.quarter,
            status: 'PLANNED',
            progress: 0,
            category: 'Career',
            skills: item.skills as never,
            order: existing + index + 1,
          },
        }),
      ),
    );
    created(res, { created: items.length, items, persisted: true });
  }),
);
