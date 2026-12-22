import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const content = JSON.parse(readFileSync(path.join(root, 'database/seed/content.json'), 'utf8'));
const outDir = path.join(root, 'frontend/public/cv');
mkdirSync(outDir, { recursive: true });

const arr = (v) => (Array.isArray(v) ? v.map(String) : []);
const p = content.profile;

const resume = {
  $schema: 'https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json',
  basics: {
    name: p.fullName,
    label: p.role,
    email: p.email,
    phone: p.phone ?? '',
    url: p.siteUrl ?? '',
    summary: content.resume.summary,
    location: { city: p.location, countryCode: 'VN' },
    profiles: content.socials
      .filter((s) => s.url)
      .map((s) => ({ network: s.platform, username: p.handle, url: s.url })),
  },
  work: content.experience.map((e) => ({
    name: e.company,
    position: e.role,
    url: e.companyUrl ?? '',
    startDate: e.startDate.slice(0, 10),
    endDate: e.endDate ? e.endDate.slice(0, 10) : '',
    summary: e.summary,
    highlights: arr(e.highlights),
  })),
  education: content.education.map((e) => ({
    institution: e.institution,
    area: e.field,
    studyType: e.degree,
    startDate: e.startDate.slice(0, 10),
    endDate: e.endDate ? e.endDate.slice(0, 10) : '',
    ...(e.grade?.startsWith('GPA') ? { score: e.grade.replace('GPA ', '') } : {}),
    courses: arr(e.highlights),
  })),
  skills: content.skills.map((s) => ({
    name: s.name,
    level: s.level,
    keywords: [s.category, ...arr(s.evidence)],
  })),
  projects: content.projects.map((pr) => ({
    name: pr.title,
    description: pr.tagline,
    highlights: arr(pr.highlights),
    keywords: arr(pr.stack),
    startDate: pr.startDate ? pr.startDate.slice(0, 10) : '',
    endDate: pr.endDate ? pr.endDate.slice(0, 10) : '',
    url: pr.repoUrl ?? '',
    roles: [pr.role],
    type: pr.status,
  })),
  certificates: content.certifications.map((c) => ({
    name: c.name,
    issuer: c.issuer,
    date: c.issuedAt.slice(0, 10),
    url: c.credentialUrl ?? '',
  })),
  languages: p.languages.map((l) => `${l.name} — ${l.level}`),
  interests: p.interests,
  meta: {
    canonical: 'https://github.com/jsonresume/resume-schema',
    version: 'v1.0.0',
    lastModified: new Date().toISOString(),
  },
};

writeFileSync(path.join(outDir, 'resume.json'), JSON.stringify(resume, null, 2));
console.log(`✓ ${path.relative(root, path.join(outDir, 'resume.json'))}`);
