import type { Content } from '@/content';
import { withoutMarks, yearRange } from '@/lib/utils';

const arr = (value: unknown): string[] => (Array.isArray(value) ? value.map(String) : []);

function monthYear(value: string | null): string {
  if (!value) return 'Present';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
}

/** JSON Resume v1.0.0 — mirrors the API serializer so exports work without a backend. */
export function toJsonResume(content: Content) {
  const p = content.profile;
  return {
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
}

/** ATS-safe plain text: single column, standard headings, no layout characters. */
export function toPlainText(content: Content): string {
  const p = content.profile;
  const lines: string[] = [];
  const rule = '-'.repeat(64);

  lines.push(p.fullName.toUpperCase(), p.role);
  lines.push([p.location, p.email, p.phone, `github.com/${p.githubHandle}`].filter(Boolean).join(' | '), '');
  lines.push('SUMMARY', rule, content.resume.summary, '');

  lines.push('SKILLS', rule);
  const grouped = new Map<string, string[]>();
  const familiar = content.skills.filter((s) => s.level === 'LEARNING').map((s) => s.name);
  for (const skill of content.skills) {
    if (skill.level === 'LEARNING') continue;
    const list = grouped.get(skill.category) ?? [];
    list.push(skill.name);
    grouped.set(skill.category, list);
  }
  for (const [category, names] of grouped) lines.push(`${category}: ${names.join(', ')}`);
  if (familiar.length) lines.push(`Familiar with: ${familiar.join(', ')}`);
  lines.push('');

  lines.push('EXPERIENCE', rule);
  for (const e of content.experience) {
    lines.push(`${e.role} | ${e.company}`);
    lines.push(`${monthYear(e.startDate)} - ${e.endDate ? monthYear(e.endDate) : 'Present'} | ${e.location}`);
    for (const h of arr(e.highlights)) lines.push(`- ${h}`);
    if (arr(e.stack).length) lines.push(`Technologies: ${arr(e.stack).join(', ')}`);
    lines.push('');
  }

  lines.push('PROJECTS', rule);
  for (const pr of content.projects.slice(0, 6)) {
    lines.push(`${pr.title} | ${pr.role}`, pr.tagline);
    for (const h of arr(pr.highlights).slice(0, 3)) lines.push(`- ${h}`);
    lines.push(`Technologies: ${arr(pr.stack).join(', ')}`);
    if (pr.repoUrl) lines.push(`Repository: ${pr.repoUrl}`);
    lines.push('');
  }

  lines.push('EDUCATION', rule);
  for (const e of content.education) {
    lines.push(`${e.institution} | ${e.degree} | ${e.field}`);
    lines.push([yearRange(e.startDate, e.endDate), e.grade].filter(Boolean).join(' | '), '');
  }

  lines.push('AWARDS AND CERTIFICATIONS', rule);
  for (const c of content.certifications)
    lines.push([c.name, c.issuer, new Date(c.issuedAt).getUTCFullYear()].filter(Boolean).join(' | '));
  lines.push('', 'LANGUAGES', rule);
  for (const l of p.languages) lines.push(`${l.name}: ${l.level}`);

  // Older parsers drop or garble Vietnamese letters, so this export is plain Latin throughout.
  return withoutMarks(lines.join('\n'));
}
