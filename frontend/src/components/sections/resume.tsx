'use client';

import { useLocale } from '@/lib/i18n';
import { dateRange, yearRange } from '@/lib/utils';
import { localized, localizedList, type Content } from '@/content';

/**
 * Screen colours are garden green; `print:` restores the original palette, so the
 * printed resume does not change with the site theme.
 *
 * The ATS-safe render: one column, real headings, selectable text, no layout
 * tables and no meaning carried by icons alone.
 */
export function ResumeDocument({ content, compact = false }: { content: Content; compact?: boolean }) {
  const { locale } = useLocale();
  const { profile, experience, skills, education, certifications, projects } = content;

  // Skills still being learned or long unused are named as such, not mixed in with the rest.
  const familiar = skills.filter((skill) => skill.level === 'LEARNING').map((skill) => skill.name);
  const grouped = skills.reduce<Record<string, string[]>>((acc, skill) => {
    if (skill.level === 'LEARNING') return acc;
    (acc[skill.category] ??= []).push(skill.name);
    return acc;
  }, {});

  return (
    <article className="resume-doc mx-auto w-full max-w-[820px] bg-white px-7 py-8 text-[#111827] shadow-[var(--shadow-lift)] sm:px-10 sm:py-10 print:shadow-none">
      <header className="border-b-2 border-[#2E5D3E] pb-4 print:border-[#0E7490]">
        <h1 className="font-display text-[30px] leading-none font-bold tracking-tight text-[#0B1220]">
          {profile.fullName}
        </h1>
        <p className="mt-1.5 font-display text-[15px] font-medium text-[#2E5D3E] print:text-[#0E7490]">
          {profile.role}
        </p>
        <p className="mt-2 text-[12.5px] leading-relaxed text-[#374151]">
          {[profile.location, profile.email, profile.phone, `github.com/${profile.githubHandle}`]
            .filter(Boolean)
            .join('  |  ')}
        </p>
      </header>

      <section className="mt-5">
        <h2 className="font-display text-[12px] font-bold tracking-[0.04em] text-[#2E5D3E] uppercase print:text-[#0E7490]">
          Summary
        </h2>
        <p className="mt-2 text-[13px] leading-[1.65] text-[#1F2937]">{content.resume.summary}</p>
      </section>

      <section className="mt-5">
        <h2 className="font-display text-[12px] font-bold tracking-[0.04em] text-[#2E5D3E] uppercase print:text-[#0E7490]">
          Skills
        </h2>
        <div className="mt-2 space-y-1">
          {Object.entries(grouped).map(([category, names]) => (
            <p key={category} className="text-[12.5px] leading-[1.6] text-[#1F2937]">
              <span className="font-semibold capitalize">{category.toLowerCase()}: </span>
              {names.join(', ')}
            </p>
          ))}
          {familiar.length ? (
            <p className="text-[12.5px] leading-[1.6] text-[#1F2937]">
              <span className="font-semibold">Familiar with: </span>
              {familiar.join(', ')}
            </p>
          ) : null}
        </div>
      </section>

      <section className="mt-5">
        <h2 className="font-display text-[12px] font-bold tracking-[0.04em] text-[#2E5D3E] uppercase print:text-[#0E7490]">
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
              <p className="text-[12.5px] font-medium text-[#2E5D3E] print:text-[#0E7490]">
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
              {role.stack.length ? (
                <p className="mt-1 text-[11.5px] text-[#4B5563] italic">
                  Technologies: {role.stack.join(', ')}
                </p>
              ) : null}
            </div>
          ))}
        </div>
      </section>

      {!compact ? (
        <section className="mt-5">
          <h2 className="font-display text-[12px] font-bold tracking-[0.04em] text-[#2E5D3E] uppercase print:text-[#0E7490]">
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
        <h2 className="font-display text-[12px] font-bold tracking-[0.04em] text-[#2E5D3E] uppercase print:text-[#0E7490]">
          Education
        </h2>
        <div className="mt-2 space-y-2">
          {education.map((item) => (
            <div key={item.id}>
              <h3 className="text-[13px] font-bold text-[#0B1220]">{item.institution}</h3>
              <p className="text-[12.5px] text-[#1F2937]">
                {[item.degree, item.field, yearRange(item.startDate, item.endDate), item.grade]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-5">
        <h2 className="font-display text-[12px] font-bold tracking-[0.04em] text-[#2E5D3E] uppercase print:text-[#0E7490]">
          Awards and Certifications
        </h2>
        <ul className="mt-2 space-y-1">
          {certifications.map((cert) => (
            <li key={cert.id} className="text-[12.5px] leading-[1.6] text-[#1F2937]">
              {[cert.name, cert.issuer].filter(Boolean).join(' — ')} (
              {new Date(cert.issuedAt).getUTCFullYear()})
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-5">
        <h2 className="font-display text-[12px] font-bold tracking-[0.04em] text-[#2E5D3E] uppercase print:text-[#0E7490]">
          Languages
        </h2>
        <p className="mt-2 text-[12.5px] text-[#1F2937]">
          {profile.languages.map((l) => `${l.name} (${l.level})`).join(' · ')}
        </p>
      </section>
    </article>
  );
}
