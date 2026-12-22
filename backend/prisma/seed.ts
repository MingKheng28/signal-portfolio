import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { readingMinutes } from '../src/lib/reading.js';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const prisma = new PrismaClient();
const seed = JSON.parse(
  readFileSync(fileURLToPath(new URL('../../database/seed/content.json', import.meta.url)), 'utf8'),
);

const date = (v: unknown): Date | null => (v ? new Date(String(v)) : null);
const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000);

async function main() {
  console.log('Seeding the portfolio…');

  const adminEmail = process.env.ADMIN_EMAIL ?? seed.profile.email;
  const adminPassword = process.env.ADMIN_PASSWORD ?? 'ChangeMe!2026';
  const owner = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { name: process.env.ADMIN_NAME ?? seed.profile.fullName },
    create: {
      email: adminEmail,
      name: process.env.ADMIN_NAME ?? seed.profile.fullName,
      passwordHash: await bcrypt.hash(adminPassword, 12),
      role: 'OWNER',
    },
  });
  console.log(`  owner: ${owner.email}`);

  const p = seed.profile;
  // Like every other section, the profile follows the seed file each time this runs.
  const profile = {
    fullName: p.fullName,
    headline: p.headline,
    tagline: p.tagline,
    summary: p.summary,
    longBio: p.longBio,
    role: p.role,
    yearsOfExp: p.yearsOfExp,
    location: p.location,
    timezone: p.timezone,
    email: p.email,
    phone: p.phone || null,
    avatarUrl: p.avatarUrl,
    resumeUrl: p.resumeUrl,
    cvUrl: p.cvUrl,
    availability: p.availability,
    languages: p.languages,
    interests: p.interests,
    values: p.values,
    funFacts: p.funFacts,
    nowItems: p.nowItems,
    githubHandle: p.githubHandle,
    siteUrl: p.siteUrl,
    seoTitle: p.seoTitle,
    seoDescription: p.seoDescription,
  };
  await prisma.profile.upsert({
    where: { id: 'singleton' },
    update: profile,
    create: { id: 'singleton', ...profile },
  });

  await prisma.socialLink.deleteMany();
  await prisma.socialLink.createMany({
    data: seed.socials.map((s: any) => ({
      platform: s.platform,
      label: s.label,
      url: s.url,
      icon: s.icon,
      order: s.order,
    })),
  });

  await prisma.experience.deleteMany();
  await prisma.experience.createMany({
    data: seed.experience.map((e: any) => ({
      company: e.company,
      companyUrl: e.companyUrl || null,
      role: e.role,
      employment: e.employment,
      location: e.location,
      remote: e.remote,
      startDate: new Date(e.startDate),
      endDate: date(e.endDate),
      current: e.current,
      summary: e.summary,
      highlights: e.highlights,
      metrics: e.metrics,
      stack: e.stack,
      order: e.order,
    })),
  });

  await prisma.education.deleteMany();
  await prisma.education.createMany({
    data: seed.education.map((e: any) => ({
      institution: e.institution,
      degree: e.degree,
      field: e.field,
      location: e.location || null,
      startDate: new Date(e.startDate),
      endDate: date(e.endDate),
      grade: e.grade || null,
      highlights: e.highlights,
    })),
  });

  for (const s of seed.skills as any[]) {
    await prisma.skill.upsert({
      where: { slug: s.slug },
      update: {
        proficiency: s.proficiency,
        level: s.level,
        blurb: s.blurb,
        color: s.color,
        featured: s.featured,
        order: s.order,
        evidence: s.evidence,
      },
      create: {
        name: s.name,
        slug: s.slug,
        category: s.category,
        level: s.level,
        proficiency: s.proficiency,
        years: s.years,
        color: s.color,
        blurb: s.blurb,
        featured: s.featured,
        order: s.order,
        evidence: s.evidence,
      },
    });
  }

  // The portfolio's own entry was renamed; move the old row so it is updated, not duplicated.
  await prisma.project.updateMany({
    where: { slug: 'signal-portfolio' },
    data: { slug: 'personal-portfolio' },
  });
  for (const pr of seed.projects as any[]) {
    await prisma.project.upsert({
      where: { slug: pr.slug },
      update: {
        title: pr.title,
        tagline: pr.tagline,
        description: pr.description,
        stack: pr.stack,
        tags: pr.tags,
        metrics: pr.metrics,
        highlights: pr.highlights,
        architecture: pr.architecture,
        coverImage: pr.coverImage || null,
        featured: pr.featured,
        order: pr.order,
      },
      create: {
        slug: pr.slug,
        title: pr.title,
        tagline: pr.tagline,
        description: pr.description,
        problem: pr.problem,
        solution: pr.solution,
        impact: pr.impact,
        role: pr.role,
        status: pr.status,
        featured: pr.featured,
        repoUrl: pr.repoUrl || null,
        liveUrl: pr.liveUrl || null,
        caseStudyUrl: pr.caseStudyUrl || null,
        coverImage: pr.coverImage || null,
        stack: pr.stack,
        tags: pr.tags,
        metrics: pr.metrics,
        highlights: pr.highlights,
        architecture: pr.architecture,
        startDate: date(pr.startDate),
        endDate: date(pr.endDate),
        stars: pr.stars,
        forks: pr.forks,
        language: pr.language,
        order: pr.order,
      },
    });
  }

  for (const post of seed.posts as any[]) {
    await prisma.post.upsert({
      where: { slug: post.slug },
      update: {
        title: post.title,
        excerpt: post.excerpt,
        content: post.content,
        tags: post.tags,
        readingMinutes: readingMinutes(post.content),
      },
      create: {
        slug: post.slug,
        title: post.title,
        excerpt: post.excerpt,
        content: post.content,
        category: post.category,
        tags: post.tags,
        status: 'PUBLISHED',
        readingMinutes: readingMinutes(post.content),
        authorId: owner.id,
        publishedAt: new Date(post.publishedAt),
        views: Math.floor(Math.random() * 400) + 40,
      },
    });
  }

  await prisma.certification.deleteMany();
  await prisma.certification.createMany({
    data: seed.certifications.map((c: any) => ({
      name: c.name,
      issuer: c.issuer,
      issuerUrl: c.issuerUrl || null,
      credentialId: c.credentialId || null,
      credentialUrl: c.credentialUrl || null,
      issuedAt: new Date(c.issuedAt),
      expiresAt: date(c.expiresAt),
      skills: c.skills,
      order: c.order,
    })),
  });

  await prisma.roadmapItem.deleteMany();
  await prisma.roadmapItem.createMany({
    data: seed.roadmap.map((r: any) => ({
      title: r.title,
      description: r.description,
      quarter: r.quarter,
      status: r.status,
      progress: r.progress,
      category: r.category,
      skills: r.skills,
      resources: r.resources,
      outcomes: r.outcomes,
      startDate: date(r.startDate),
      targetDate: date(r.targetDate),
      order: r.order,
    })),
  });

  await prisma.careerGoal.deleteMany();
  await prisma.careerGoal.createMany({
    data: seed.goals.map((g: any) => ({
      title: g.title,
      description: g.description,
      horizon: g.horizon,
      status: g.status,
      progress: g.progress,
      targetDate: date(g.targetDate),
      why: g.why,
      milestones: g.milestones,
      metrics: g.metrics,
      order: g.order,
    })),
  });

  await prisma.openSourceContribution.deleteMany();
  await prisma.openSourceContribution.createMany({
    data: seed.contributions.map((c: any) => ({
      repo: c.repo,
      repoUrl: c.repoUrl,
      title: c.title,
      description: c.description,
      kind: c.kind,
      url: c.url,
      state: c.state,
      language: c.language,
      mergedAt: date(c.mergedAt),
    })),
  });

  await prisma.testimonial.deleteMany();
  await prisma.testimonial.createMany({
    data: seed.testimonials.map((t: any) => ({
      author: t.author,
      role: t.role,
      company: t.company,
      quote: t.quote,
      relation: t.relation,
      featured: t.featured,
      order: t.order,
    })),
  });

  const g = seed.github;
  await prisma.githubSnapshot.create({
    data: {
      username: g.username,
      followers: g.followers,
      following: g.following,
      publicRepos: g.publicRepos,
      totalStars: g.totalStars,
      totalForks: g.totalForks,
      languages: g.languages,
      specializations: g.specializations,
      score: {
        overall: 62,
        breakdown: [
          { label: 'Repository hygiene', value: 58 },
          { label: 'Documentation', value: 75 },
          { label: 'Recent activity', value: 67 },
          { label: 'Portfolio breadth', value: 100 },
        ],
      },
    },
  });

  await prisma.resumeVariant.upsert({
    where: { slug: 'backend-fullstack' },
    update: {},
    create: {
      name: 'Backend / Fullstack — default',
      slug: 'backend-fullstack',
      targetRole: seed.resume.targetRole,
      summary: seed.resume.summary,
      keywords: seed.resume.keywords,
      isDefault: true,
      sections: ['summary', 'skills', 'experience', 'projects', 'education', 'certifications'],
    },
  });

  // Believable engagement records so the dashboard opens populated, not empty.
  await prisma.contactMessage.deleteMany();
  await prisma.contactMessage.createMany({
    data: [
      {
        name: 'Linh Phạm',
        email: 'linh.pham@example.vn',
        company: 'Fintech startup (HCMC)',
        subject: 'Backend Engineer — Node.js / PostgreSQL',
        message:
          'We are building a payments ledger team and your transaction/concurrency write-up matched what we need. Are you open to a 30-minute call next week?',
        intent: 'opportunity',
        status: 'NEW',
        createdAt: daysAgo(1),
      },
      {
        name: 'Daniel Weber',
        email: 'daniel@example.de',
        company: 'Remote SaaS',
        subject: 'Contract: realtime support dashboard',
        message:
          'Need a WebSocket layer for an existing support tool, roughly 6 weeks. Your realtime-crm repo is close to what we want. What is your availability and rate?',
        intent: 'freelance',
        status: 'READ',
        createdAt: daysAgo(4),
        budget: '€4k–6k',
        timeline: '6 weeks',
      },
      {
        name: 'Trần Minh',
        email: 'minh.tran@example.vn',
        company: 'Agency',
        subject: 'Question about the SSO reference',
        message:
          'Read your SSO article — how do you handle refresh token reuse detection across multiple devices? Would love to compare notes.',
        intent: 'question',
        status: 'REPLIED',
        createdAt: daysAgo(9),
        repliedAt: daysAgo(8),
      },
      {
        name: 'Ayumi Sato',
        email: 'ayumi@example.jp',
        company: 'Commerce platform',
        subject: 'Spring Boot concurrency role',
        message:
          'Your checkout locking approach is exactly the problem we are solving. We have a mid-level backend opening, remote-friendly within APAC.',
        intent: 'opportunity',
        status: 'NEW',
        createdAt: daysAgo(2),
      },
      {
        name: 'Growth Newsletter',
        email: 'promo@example.biz',
        company: '',
        subject: 'Boost your repo stars fast',
        message: 'Buy stars and followers for your GitHub repositories, cheap and instant delivery.',
        intent: 'question',
        status: 'SPAM',
        createdAt: daysAgo(12),
      },
    ],
  });

  await prisma.subscriber.deleteMany();
  await prisma.subscriber.createMany({
    data: [
      { email: 'reader1@example.com', name: 'Huy', source: 'blog', confirmed: true, createdAt: daysAgo(20) },
      {
        email: 'reader2@example.com',
        name: 'Anna',
        source: 'footer',
        confirmed: true,
        createdAt: daysAgo(11),
      },
      { email: 'reader3@example.com', source: 'blog', confirmed: false, createdAt: daysAgo(3) },
    ],
  });

  const paths = [
    '/',
    '/work',
    '/resume',
    '/blog',
    '/career-lab',
    '/github',
    '/roadmap',
    '/contact',
    '/work/realtime-crm',
    '/blog/sso-without-regret',
  ];
  const events: any[] = [];
  for (let i = 0; i < 240; i += 1) {
    const day = Math.floor(Math.random() * 30);
    const path = paths[Math.floor(Math.random() * paths.length)]!;
    events.push({
      type: Math.random() > 0.75 ? 'cta_click' : 'page_view',
      path,
      sessionId: `sess-${Math.floor(Math.random() * 90)}`,
      visitorId: `visitor-${Math.floor(Math.random() * 60)}`,
      referrer: ['https://github.com', 'https://www.google.com', 'https://www.linkedin.com', 'direct'][
        Math.floor(Math.random() * 4)
      ],
      device: Math.random() > 0.45 ? 'desktop' : 'mobile',
      browser: ['Chrome', 'Safari', 'Firefox', 'Edge'][Math.floor(Math.random() * 4)],
      duration: Math.floor(Math.random() * 240),
      createdAt: daysAgo(day),
    });
  }
  await prisma.analyticsEvent.deleteMany();
  await prisma.analyticsEvent.createMany({ data: events });

  const jd = `Senior Backend Engineer (Node.js / TypeScript)
We are looking for an engineer to own our real-time messaging and identity services.
Requirements: 4+ years with Node.js and TypeScript, PostgreSQL schema design and query tuning,
WebSocket or event-driven systems, JWT/OAuth and SSO, Docker and CI/CD, strong testing habits.
Nice to have: Kubernetes, Kafka, OpenTelemetry observability, AWS, experience with multi-tenant SaaS.
You will lead architecture decisions and mentor two engineers.`;

  const target = await prisma.jobTarget.create({
    data: {
      company: 'Northwind Payments',
      role: 'Senior Backend Engineer',
      location: 'Remote (APAC)',
      url: 'https://example.com/jobs/senior-backend',
      description: jd,
      seniority: 'Senior',
      status: 'PUBLISHED',
      keywords: ['node.js', 'typescript', 'postgresql', 'websocket', 'jwt', 'docker'],
      requirements: ['kubernetes', 'kafka', 'opentelemetry', 'aws'],
    },
  });
  await prisma.matchReport.create({
    data: {
      jobTargetId: target.id,
      userId: owner.id,
      label: 'Northwind Payments — Senior Backend',
      score: 74,
      verdict: 'GOOD',
      engine: 'local-tfidf-v1',
      matched: [
        {
          term: 'node.js',
          weight: 1.6,
          required: true,
          matched: true,
          evidence: ['Skill: Node.js (87%)', 'Project: Realtime CRM / Customer Support'],
        },
      ],
      gaps: [
        {
          term: 'kubernetes',
          priority: 'critical',
          reason: 'Listed as a requirement and not evidenced.',
          action: 'Deploy the API to a local cluster and publish the manifests.',
          resource: {
            label: 'Kubernetes basics',
            url: 'https://kubernetes.io/docs/tutorials/kubernetes-basics/',
          },
          estimatedWeeks: 6,
        },
      ],
      strengths: [{ term: 'postgresql', evidence: ['Skill: PostgreSQL (85%)'], weight: 1.4 }],
      suggestions: [
        'Lead with the target title and top three matched terms.',
        'Add ownership signals for a senior role.',
      ],
      tailoredBullets: [],
      atsChecks: [{ label: 'Keyword coverage ≥ 60%', pass: true, detail: '74% coverage.' }],
    },
  });

  await prisma.siteSetting.upsert({
    where: { key: 'theme' },
    update: {},
    create: { key: 'theme', value: { mode: 'dark', accent: 'signal-cyan', motion: 'full' } },
  });

  const counts = {
    projects: await prisma.project.count(),
    posts: await prisma.post.count(),
    skills: await prisma.skill.count(),
    experience: await prisma.experience.count(),
    messages: await prisma.contactMessage.count(),
    events: await prisma.analyticsEvent.count(),
  };
  console.log('Seed complete:', counts);
  console.log(`Sign in at /dashboard as ${adminEmail} with ADMIN_PASSWORD from .env`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
