import PDFDocument from 'pdfkit';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const content = JSON.parse(readFileSync(path.join(root, 'database/seed/content.json'), 'utf8'));
const outDir = path.join(root, 'frontend/public/cv');
mkdirSync(outDir, { recursive: true });

const arr = (v) => (Array.isArray(v) ? v.map(String) : []);
const monthYear = (v) => {
  if (!v) return 'Present';
  const d = new Date(v);
  return Number.isNaN(d.getTime())
    ? String(v)
    : d.toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
};

function build(variant) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margin: 48,
      info: {
        Title: `${content.profile.fullName} — ${variant.toUpperCase()}`,
        Author: content.profile.fullName,
      },
    });
    const chunks = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const p = content.profile;
    const ink = '#111827';
    const muted = '#4B5563';
    const accent = '#0E7490';

    const heading = (text) => {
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
    const bullet = (text) =>
      doc.font('Helvetica').fontSize(9.5).fillColor(ink).text(`•  ${text}`, { indent: 6, lineGap: 1.6 });

    doc.fillColor(ink).font('Helvetica-Bold').fontSize(22).text(p.fullName);
    doc.moveDown(0.2);
    doc.font('Helvetica').fontSize(11).fillColor(accent).text(p.role);
    doc.moveDown(0.25);
    doc
      .fontSize(9)
      .fillColor(muted)
      .text([p.location, p.email, p.phone, `github.com/${p.githubHandle}`].filter(Boolean).join('  |  '));

    heading('Summary');
    doc.text(content.resume.summary, { lineGap: 2 });

    heading('Core Skills');
    const grouped = new Map();
    for (const s of content.skills) {
      const list = grouped.get(s.category) ?? [];
      list.push(s.name);
      grouped.set(s.category, list);
    }
    for (const [category, names] of grouped) {
      doc.font('Helvetica-Bold').fontSize(9.5).text(`${category}: `, { continued: true });
      doc.font('Helvetica').text(names.join(', '), { lineGap: 1.5 });
    }

    heading('Experience');
    for (const e of content.experience) {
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
      doc
        .font('Helvetica-Oblique')
        .fontSize(8.5)
        .fillColor(muted)
        .text(`Stack: ${arr(e.stack).join(', ')}`);
      doc.moveDown(0.5);
    }

    heading('Selected Projects');
    const limit = variant === 'cv' ? content.projects.length : 5;
    for (const pr of content.projects.slice(0, limit)) {
      doc.font('Helvetica-Bold').fontSize(10).fillColor(ink).text(pr.title);
      doc.font('Helvetica').fontSize(9.5).fillColor(ink).text(pr.tagline, { lineGap: 1.5 });
      for (const h of arr(pr.highlights).slice(0, variant === 'cv' ? 4 : 2)) bullet(h);
      doc
        .font('Helvetica-Oblique')
        .fontSize(8.5)
        .fillColor(muted)
        .text(`Stack: ${arr(pr.stack).join(', ')}${pr.repoUrl ? `  ·  ${pr.repoUrl}` : ''}`);
      doc.moveDown(0.45);
    }

    heading('Education');
    for (const e of content.education) {
      doc.font('Helvetica-Bold').fontSize(10).fillColor(ink).text(`${e.institution} — ${e.degree}`);
      doc
        .font('Helvetica')
        .fontSize(9)
        .fillColor(muted)
        .text(`${e.field}  |  ${monthYear(e.startDate)} – ${e.endDate ? monthYear(e.endDate) : 'Present'}`);
      doc.moveDown(0.35);
    }

    heading('Certifications');
    for (const c of content.certifications)
      doc
        .font('Helvetica')
        .fontSize(9.5)
        .fillColor(ink)
        .text(`${c.name} — ${c.issuer} (${monthYear(c.issuedAt)})`);

    if (variant === 'cv') {
      heading('Personal Development Roadmap');
      for (const r of content.roadmap) {
        doc.font('Helvetica-Bold').fontSize(9.5).fillColor(ink).text(`${r.quarter} — ${r.title}`);
        doc.font('Helvetica').fontSize(9).fillColor(muted).text(r.description, { lineGap: 1.4 });
        doc.moveDown(0.3);
      }
      heading('Career Goals');
      for (const g of content.goals) {
        doc.font('Helvetica-Bold').fontSize(9.5).fillColor(ink).text(g.title);
        doc.font('Helvetica').fontSize(9).fillColor(muted).text(g.description, { lineGap: 1.4 });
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

for (const variant of ['resume', 'cv']) {
  const buffer = await build(variant);
  const file = path.join(outDir, `${variant}.pdf`);
  writeFileSync(file, buffer);
  console.log(`✓ ${path.relative(root, file)} (${(buffer.length / 1024).toFixed(1)} KB)`);
}
