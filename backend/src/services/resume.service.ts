import PDFDocument from 'pdfkit';
import type { SeedContent } from '../data/seed.js';

type Row = Record<string, any>;

const arr = (v: unknown): string[] => (Array.isArray(v) ? v.map(String) : []);

function monthYear(value: unknown): string {
  if (!value) return 'Present';
  const d = new Date(String(value));
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
}

function yearRange(start: unknown, end: unknown): string {
  const from = new Date(String(start)).getUTCFullYear();
  if (!end) return `${from} – Present`;
  const until = new Date(String(end));
  const to = until.getUTCFullYear();
  const years = from === to ? `${from}` : `${from} – ${to}`;
  return until.getTime() > Date.now() ? `${years} (expected)` : years;
}

/** The standard PDF fonts and older parsers have no Vietnamese letters. */
export function withoutMarks(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');
}

const familiarWith = (skills: Row[]): string =>
  skills
    .filter((s) => s.level === 'LEARNING')
    .map((s) => s.name)
    .join(', ');

const certificateLine = (c: Row): string =>
  `${[c.name, c.issuer].filter(Boolean).join(' — ')} (${new Date(String(c.issuedAt)).getUTCFullYear()})`;

/** JSON Resume v1.0.0 — the interoperable format consumed by resume parsers and registries. */
export function toJsonResume(content: SeedContent) {
  const p = content.profile as Row;
  return {
    $schema: 'https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json',
    basics: {
      name: p.fullName,
      label: p.role,
      email: p.email,
      phone: p.phone ?? '',
      url: p.siteUrl ?? '',
      summary: content.resume.summary ?? p.summary,
      location: { city: p.location, countryCode: 'VN' },
      profiles: content.socials
        .filter((s: Row) => s.url)
        .map((s: Row) => ({ network: s.platform, username: p.githubHandle, url: s.url })),
    },
    work: content.experience.map((e: Row) => ({
      name: e.company,
      position: e.role,
      url: e.companyUrl ?? '',
      startDate: String(e.startDate).slice(0, 10),
      endDate: e.endDate ? String(e.endDate).slice(0, 10) : '',
      summary: e.summary,
      highlights: arr(e.highlights),
    })),
    education: content.education.map((e: Row) => ({
      institution: e.institution,
      area: e.field,
      studyType: e.degree,
      startDate: String(e.startDate).slice(0, 10),
      endDate: e.endDate ? String(e.endDate).slice(0, 10) : '',
      ...(e.grade?.startsWith('GPA') ? { score: e.grade.replace('GPA ', '') } : {}),
      courses: arr(e.highlights),
    })),
    skills: content.skills.map((s: Row) => ({
      name: s.name,
      level: s.level,
      keywords: [s.category, ...arr(s.evidence)],
    })),
    projects: content.projects.map((pr: Row) => ({
      name: pr.title,
      description: pr.tagline,
      highlights: arr(pr.highlights),
      keywords: arr(pr.stack),
      startDate: pr.startDate ? String(pr.startDate).slice(0, 10) : '',
      endDate: pr.endDate ? String(pr.endDate).slice(0, 10) : '',
      url: pr.repoUrl ?? '',
      roles: [pr.role],
      type: pr.status,
    })),
    certificates: content.certifications.map((c: Row) => ({
      name: c.name,
      issuer: c.issuer,
      date: String(c.issuedAt).slice(0, 10),
      url: c.credentialUrl ?? '',
    })),
    languages: arr((p.languages as Row[] | undefined)?.map((l) => `${l.name} — ${l.level}`)),
    interests: arr(p.interests),
    meta: {
      canonical: 'https://github.com/jsonresume/resume-schema',
      version: 'v1.0.0',
      lastModified: new Date().toISOString(),
    },
  };
}

/** ATS-safe plain text: single column, standard headings, no layout characters. */
export function toPlainText(content: SeedContent): string {
  const p = content.profile as Row;
  const lines: string[] = [];
  const rule = '-'.repeat(64);

  lines.push(String(p.fullName).toUpperCase());
  lines.push(String(p.role));
  lines.push([p.location, p.email, p.phone, `github.com/${p.githubHandle}`].filter(Boolean).join(' | '));
  lines.push('');
  lines.push('SUMMARY');
  lines.push(rule);
  lines.push(String(content.resume.summary ?? p.summary));
  lines.push('');

  lines.push('SKILLS');
  lines.push(rule);
  const grouped = new Map<string, string[]>();
  for (const s of content.skills as Row[]) {
    if (s.level === 'LEARNING') continue;
    const list = grouped.get(String(s.category)) ?? [];
    list.push(String(s.name));
    grouped.set(String(s.category), list);
  }
  for (const [category, names] of grouped) lines.push(`${category}: ${names.join(', ')}`);
  const familiar = familiarWith(content.skills as Row[]);
  if (familiar) lines.push(`Familiar with: ${familiar}`);
  lines.push('');

  lines.push('EXPERIENCE');
  lines.push(rule);
  for (const e of content.experience as Row[]) {
    lines.push(`${e.role} | ${e.company}`);
    lines.push(`${monthYear(e.startDate)} - ${e.endDate ? monthYear(e.endDate) : 'Present'} | ${e.location}`);
    for (const h of arr(e.highlights)) lines.push(`- ${h}`);
    if (arr(e.stack).length) lines.push(`Technologies: ${arr(e.stack).join(', ')}`);
    lines.push('');
  }

  lines.push('PROJECTS');
  lines.push(rule);
  for (const pr of (content.projects as Row[]).slice(0, 6)) {
    lines.push(`${pr.title} | ${pr.role}`);
    lines.push(String(pr.tagline));
    for (const h of arr(pr.highlights).slice(0, 3)) lines.push(`- ${h}`);
    lines.push(`Technologies: ${arr(pr.stack).join(', ')}`);
    if (pr.repoUrl) lines.push(`Repository: ${pr.repoUrl}`);
    lines.push('');
  }

  lines.push('EDUCATION');
  lines.push(rule);
  for (const e of content.education as Row[]) {
    lines.push(`${e.institution} | ${e.degree} | ${e.field}`);
    lines.push([yearRange(e.startDate, e.endDate), e.grade].filter(Boolean).join(' | '));
    lines.push('');
  }

  lines.push('AWARDS AND CERTIFICATIONS');
  lines.push(rule);
  for (const c of content.certifications as Row[]) {
    lines.push(certificateLine(c));
  }
  lines.push('');
  lines.push('LANGUAGES');
  lines.push(rule);
  for (const l of (p.languages ?? []) as Row[]) lines.push(`${l.name}: ${l.level}`);

  return withoutMarks(lines.join('\n'));
}

/** Selectable-text PDF, single column, standard fonts — parseable by every ATS. */
export function toPdfBuffer(source: SeedContent, variant: 'resume' | 'cv' = 'resume'): Promise<Buffer> {
  const content = JSON.parse(withoutMarks(JSON.stringify(source))) as SeedContent;
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margin: 48,
      info: {
        Title: `${content.profile.fullName} — ${variant.toUpperCase()}`,
        Author: String(content.profile.fullName),
      },
    });
    const chunks: Buffer[] = [];
    doc.on('data', (c: Buffer) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const p = content.profile as Row;
    const ink = '#111827';
    const muted = '#4B5563';
    const accent = '#0E7490';

    const heading = (text: string) => {
      doc.moveDown(0.9);
      doc
        .fillColor(accent)
        .font('Helvetica-Bold')
        .fontSize(11)
        .text(text.toUpperCase(), { characterSpacing: 1.2 });
      doc
        .moveTo(48, doc.y + 3)
        .lineTo(547, doc.y + 3)
        .strokeColor('#D1D5DB')
        .lineWidth(0.7)
        .stroke();
      doc.moveDown(0.5);
      doc.fillColor(ink).font('Helvetica').fontSize(9.5);
    };

    const bullet = (text: string) => {
      doc.font('Helvetica').fontSize(9.5).fillColor(ink).text(`•  ${text}`, { indent: 6, lineGap: 1.6 });
    };

    doc.fillColor(ink).font('Helvetica-Bold').fontSize(22).text(String(p.fullName));
    doc.moveDown(0.2);
    doc.font('Helvetica').fontSize(11).fillColor(accent).text(String(p.role));
    doc.moveDown(0.25);
    doc
      .fontSize(9)
      .fillColor(muted)
      .text([p.location, p.email, p.phone, `github.com/${p.githubHandle}`].filter(Boolean).join('  |  '));

    heading('Summary');
    doc.text(String(content.resume.summary ?? p.summary), { lineGap: 2 });

    heading('Core Skills');
    const grouped = new Map<string, string[]>();
    for (const s of content.skills as Row[]) {
      if (s.level === 'LEARNING') continue;
      const list = grouped.get(String(s.category)) ?? [];
      list.push(String(s.name));
      grouped.set(String(s.category), list);
    }
    for (const [category, names] of grouped) {
      doc.font('Helvetica-Bold').fontSize(9.5).text(`${category}: `, { continued: true });
      doc.font('Helvetica').text(names.join(', '), { lineGap: 1.5 });
    }
    const familiar = familiarWith(content.skills as Row[]);
    if (familiar) {
      doc.font('Helvetica-Bold').fontSize(9.5).text('Familiar with: ', { continued: true });
      doc.font('Helvetica').text(familiar, { lineGap: 1.5 });
    }

    heading('Experience');
    for (const e of content.experience as Row[]) {
      doc.font('Helvetica-Bold').fontSize(10.5).fillColor(ink).text(`${e.role} — ${e.company}`);
      doc
        .font('Helvetica')
        .fontSize(9)
        .fillColor(muted)
        .text(
          `${monthYear(e.startDate)} – ${e.endDate ? monthYear(e.endDate) : 'Present'}  |  ${e.location}`,
        );
      doc.moveDown(0.25);
      for (const h of arr(e.highlights)) bullet(h);
      doc.moveDown(0.2);
      if (arr(e.stack).length)
        doc
          .font('Helvetica-Oblique')
          .fontSize(8.5)
          .fillColor(muted)
          .text(`Stack: ${arr(e.stack).join(', ')}`);
      doc.moveDown(0.5);
    }

    heading('Selected Projects');
    const limit = variant === 'cv' ? (content.projects as Row[]).length : 5;
    for (const pr of (content.projects as Row[]).slice(0, limit)) {
      doc.font('Helvetica-Bold').fontSize(10).fillColor(ink).text(String(pr.title));
      doc.font('Helvetica').fontSize(9.5).fillColor(ink).text(String(pr.tagline), { lineGap: 1.5 });
      for (const h of arr(pr.highlights).slice(0, variant === 'cv' ? 4 : 2)) bullet(h);
      doc
        .font('Helvetica-Oblique')
        .fontSize(8.5)
        .fillColor(muted)
        .text(`Stack: ${arr(pr.stack).join(', ')}${pr.repoUrl ? `  ·  ${pr.repoUrl}` : ''}`);
      doc.moveDown(0.45);
    }

    heading('Education');
    for (const e of content.education as Row[]) {
      doc.font('Helvetica-Bold').fontSize(10).fillColor(ink).text(`${e.institution} — ${e.degree}`);
      doc
        .font('Helvetica')
        .fontSize(9)
        .fillColor(muted)
        .text([e.field, yearRange(e.startDate, e.endDate), e.grade].filter(Boolean).join('  |  '));
      doc.moveDown(0.35);
    }

    heading('Awards and Certifications');
    for (const c of content.certifications as Row[]) {
      doc.font('Helvetica').fontSize(9.5).fillColor(ink).text(certificateLine(c));
    }

    if (variant === 'cv') {
      heading('Personal Development Roadmap');
      for (const r of content.roadmap as Row[]) {
        doc.font('Helvetica-Bold').fontSize(9.5).fillColor(ink).text(`${r.quarter} — ${r.title}`);
        doc.font('Helvetica').fontSize(9).fillColor(muted).text(String(r.description), { lineGap: 1.4 });
        doc.moveDown(0.3);
      }
      heading('Career Goals');
      for (const g of content.goals as Row[]) {
        doc.font('Helvetica-Bold').fontSize(9.5).fillColor(ink).text(String(g.title));
        doc.font('Helvetica').fontSize(9).fillColor(muted).text(String(g.description), { lineGap: 1.4 });
        doc.moveDown(0.3);
      }
    }

    doc.moveDown(0.8);
    doc
      .fontSize(8)
      .fillColor(muted)
      .text(
        `Generated ${new Date().toISOString().slice(0, 10)} · ATS-safe single-column export · jsonresume.org compatible`,
        { align: 'center' },
      );
    doc.end();
  });
}
