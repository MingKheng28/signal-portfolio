'use client';

import { Check, Download, FileJson, FileText, Printer, ShieldCheck, X } from 'lucide-react';
import { Section, Reveal } from '@/components/ui/section';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/card';
import { useLocale } from '@/lib/i18n';
import { dateRange } from '@/lib/utils';
import { localized, localizedList, type Content } from '@/content';

/**
 * The ATS-safe render: one column, real headings, selectable text, no layout
 * tables and no meaning carried by icons alone.
 */
export function ResumeDocument({ content, compact = false }: { content: Content; compact?: boolean }) {
  const { locale } = useLocale();
  const { profile, experience, skills, education, certifications, projects } = content;

  const grouped = skills.reduce<Record<string, string[]>>((acc, skill) => {
    (acc[skill.category] ??= []).push(skill.name);
    return acc;
  }, {});

  return (
    <article className="resume-doc mx-auto w-full max-w-[820px] bg-white px-7 py-8 text-[#111827] shadow-[0_30px_80px_-40px_rgba(0,0,0,0.6)] sm:px-10 sm:py-10 print:shadow-none">
      <header className="border-b-2 border-[#0E7490] pb-4">
        <h1 className="font-display text-[30px] leading-none font-bold tracking-tight text-[#0B1220]">
          {profile.fullName}
        </h1>
        <p className="mt-1.5 font-display text-[15px] font-medium text-[#0E7490]">{profile.role}</p>
        <p className="mt-2 text-[12.5px] leading-relaxed text-[#374151]">
          {[profile.location, profile.email, profile.phone, `github.com/${profile.githubHandle}`]
            .filter(Boolean)
            .join('  |  ')}
        </p>
      </header>

      <section className="mt-5">
        <h2 className="font-display text-[12px] font-bold tracking-[0.16em] text-[#0E7490] uppercase">
          Summary
        </h2>
        <p className="mt-2 text-[13px] leading-[1.65] text-[#1F2937]">{content.resume.summary}</p>
      </section>

      <section className="mt-5">
        <h2 className="font-display text-[12px] font-bold tracking-[0.16em] text-[#0E7490] uppercase">
          Skills
        </h2>
        <div className="mt-2 space-y-1">
          {Object.entries(grouped).map(([category, names]) => (
            <p key={category} className="text-[12.5px] leading-[1.6] text-[#1F2937]">
              <span className="font-semibold capitalize">{category.toLowerCase()}: </span>
              {names.join(', ')}
            </p>
          ))}
        </div>
      </section>

      <section className="mt-5">
        <h2 className="font-display text-[12px] font-bold tracking-[0.16em] text-[#0E7490] uppercase">
          Experience
        </h2>
        <div className="mt-2.5 space-y-4">
          {experience.map((role) => (
            <div key={role.id} className="print-block">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <h3 className="text-[14px] font-bold text-[#0B1220]">{role.role}</h3>
                <span className="font-mono text-[11.5px] text-[#4B5563]">
                  {dateRange(role.startDate, role.endDate)}
                </span>
              </div>
              <p className="text-[12.5px] font-medium text-[#0E7490]">
                {role.company} — {role.location}
              </p>
              <ul className="mt-1.5 space-y-1">
                {localizedList(role as never, 'highlights', locale).map((highlight) => (
                  <li key={highlight} className="flex gap-2 text-[12.5px] leading-[1.6] text-[#1F2937]">
                    <span aria-hidden="true">•</span>
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-1 text-[11.5px] text-[#4B5563] italic">
                Technologies: {role.stack.join(', ')}
              </p>
            </div>
          ))}
        </div>
      </section>

      {!compact ? (
        <section className="mt-5">
          <h2 className="font-display text-[12px] font-bold tracking-[0.16em] text-[#0E7490] uppercase">
            Selected Projects
          </h2>
          <div className="mt-2.5 space-y-3">
            {projects.slice(0, 5).map((project) => (
              <div key={project.slug} className="print-block">
                <h3 className="text-[13.5px] font-bold text-[#0B1220]">{project.title}</h3>
                <p className="text-[12.5px] leading-[1.6] text-[#1F2937]">
                  {localized(project as never, 'tagline', locale)}
                </p>
                <p className="mt-0.5 text-[11.5px] text-[#4B5563] italic">
                  Technologies: {project.stack.join(', ')}
                  {project.repoUrl ? ` · ${project.repoUrl}` : ''}
                </p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <section className="mt-5">
        <h2 className="font-display text-[12px] font-bold tracking-[0.16em] text-[#0E7490] uppercase">
          Education
        </h2>
        <div className="mt-2 space-y-2">
          {education.map((item) => (
            <div key={item.id}>
              <h3 className="text-[13px] font-bold text-[#0B1220]">{item.institution}</h3>
              <p className="text-[12.5px] text-[#1F2937]">
                {item.degree} · {item.field} · {dateRange(item.startDate, item.endDate)}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-5">
        <h2 className="font-display text-[12px] font-bold tracking-[0.16em] text-[#0E7490] uppercase">
          Certifications
        </h2>
        <ul className="mt-2 space-y-1">
          {certifications.map((cert) => (
            <li key={cert.id} className="text-[12.5px] leading-[1.6] text-[#1F2937]">
              {cert.name} — {cert.issuer} ({new Date(cert.issuedAt).getFullYear()})
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-5">
        <h2 className="font-display text-[12px] font-bold tracking-[0.16em] text-[#0E7490] uppercase">
          Languages
        </h2>
        <p className="mt-2 text-[12.5px] text-[#1F2937]">
          {profile.languages.map((l) => `${l.name} (${l.level})`).join(' · ')}
        </p>
      </section>
    </article>
  );
}

export function ResumeSection({ content }: { content: Content }) {
  const { t } = useLocale();
  const checks = content.resume.atsChecks;
  const passed = checks.filter((c) => c.pass).length;

  return (
    <Section
      id="resume"
      kicker={t('section.resumeKicker')}
      title={t('section.resume')}
      tone="forge"
      intro={t('resume.note')}
      aside={
        <div className="flex flex-wrap gap-2">
          <Button asChild size="sm" data-track="resume-pdf">
            <a href="/api/resume/pdf?variant=resume" download>
              <Download className="h-3.5 w-3.5" />
              {t('resume.download')}
            </a>
          </Button>
          <Button asChild size="sm" variant="outline">
            <a href="/api/resume/pdf?variant=cv" download>
              <Download className="h-3.5 w-3.5" />
              {t('cta.cv')}
            </a>
          </Button>
          <Button asChild size="sm" variant="outline">
            <a href="/api/resume/txt" download>
              <FileText className="h-3.5 w-3.5" />
              {t('resume.txt')}
            </a>
          </Button>
          <Button asChild size="sm" variant="outline">
            <a href="/api/resume/json" download>
              <FileJson className="h-3.5 w-3.5" />
              {t('resume.json')}
            </a>
          </Button>
          <Button size="sm" variant="ghost" onClick={() => window.print()}>
            <Printer className="h-3.5 w-3.5" />
            {t('resume.print')}
          </Button>
        </div>
      }
    >
      <div className="grid gap-8 lg:grid-cols-[300px_minmax(0,1fr)]">
        <aside className="no-print space-y-4 lg:sticky lg:top-[96px] lg:self-start">
          <Reveal>
            <div className="panel rounded-[12px] p-5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[var(--color-verify-400)]" />
                <h3 className="mono-label !text-[var(--text)]">{t('resume.ats')}</h3>
              </div>
              <p className="mt-2 font-display text-2xl font-bold text-[var(--color-verify-400)]">
                {passed}/{checks.length}
              </p>
              <ul className="mt-3 space-y-2">
                {checks.map((check) => (
                  <li key={check.label} className="flex items-start gap-2 text-[12.5px] leading-snug">
                    {check.pass ? (
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-verify-400)]" />
                    ) : (
                      <X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-alert-400)]" />
                    )}
                    <span className="text-[var(--text-dim)]">{check.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal delay={0.06}>
            <div className="panel rounded-[12px] p-5">
              <h3 className="mono-label">{t('resume.target')}</h3>
              <p className="mt-2 font-display text-[15px] font-semibold text-[var(--text)]">
                {content.resume.targetRole}
              </p>
              <h3 className="mono-label mt-4">{t('resume.keywords')}</h3>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {content.resume.keywords.map((keyword) => (
                  <Badge key={keyword} tone="signal">
                    {keyword}
                  </Badge>
                ))}
              </div>
            </div>
          </Reveal>
        </aside>

        <Reveal delay={0.04}>
          <div className="no-print overflow-hidden rounded-[12px] border border-[var(--line-strong)] bg-[var(--surface-2)] p-3 sm:p-5">
            <div className="mb-3 flex items-center justify-between font-mono text-[10.5px] tracking-[0.14em] text-[var(--text-faint)] uppercase">
              <span>{t('resume.preview')}</span>
              <span>A4 · single column · selectable text</span>
            </div>
            <div className="max-h-[720px] overflow-y-auto rounded-[8px]">
              <ResumeDocument content={content} />
            </div>
          </div>
          <div className="hidden print:block">
            <ResumeDocument content={content} />
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
