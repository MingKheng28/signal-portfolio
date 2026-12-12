'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Building2, ChevronDown, MapPin } from 'lucide-react';
import { Section, Reveal } from '@/components/ui/section';
import { Badge } from '@/components/ui/card';
import { useLocale } from '@/lib/i18n';
import { dateRange, duration } from '@/lib/utils';
import { localized, localizedList, type Education, type Experience } from '@/content';

const EMPLOYMENT_TONE: Record<string, 'signal' | 'data' | 'forge' | 'pulse' | 'success'> = {
  FULL_TIME: 'signal',
  CONTRACT: 'data',
  FREELANCE: 'forge',
  INTERNSHIP: 'pulse',
  EDUCATION: 'success',
  PART_TIME: 'signal',
};

export function ExperienceSection({
  experience,
  education,
}: {
  experience: Experience[];
  education: Education[];
}) {
  const { t, locale } = useLocale();
  const [expanded, setExpanded] = useState<string | null>(experience[0]?.id ?? null);

  return (
    <Section
      id="experience"
      kicker={t('section.experienceKicker')}
      title={t('section.experience')}
      tone="flux"
      intro={
        locale === 'vi'
          ? 'Mỗi mục là một hệ thống thật: vấn đề, quyết định kiến trúc và cách nó chịu tải.'
          : 'Each entry is a real system: the problem, the architectural decision, and how it holds up under load.'
      }
    >
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        <ol className="relative space-y-3 border-l border-[var(--line)] pl-6 sm:pl-8">
          {experience.map((role, index) => {
            const open = expanded === role.id;
            return (
              <Reveal key={role.id} delay={index * 0.05}>
                <li className="relative">
                  <span
                    className={`absolute top-5 -left-[31px] grid h-3.5 w-3.5 place-items-center rounded-full border-2 sm:-left-[39px] ${
                      role.current
                        ? 'border-[var(--color-verify-400)] bg-[var(--bg)] shadow-[0_0_12px_var(--color-verify-400)]'
                        : 'border-[var(--line-strong)] bg-[var(--bg)]'
                    }`}
                  >
                    {role.current ? (
                      <span className="h-1 w-1 rounded-full bg-[var(--color-verify-400)]" />
                    ) : null}
                  </span>

                  <div
                    className={`panel overflow-hidden rounded-[11px] transition-colors duration-300 ${open ? 'border-[var(--line-strong)]' : ''}`}
                  >
                    <button
                      type="button"
                      onClick={() => setExpanded(open ? null : role.id)}
                      aria-expanded={open}
                      className="flex w-full items-start gap-4 px-4 py-4 text-left transition-colors hover:bg-[var(--surface-2)] sm:px-5"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-[16.5px] leading-snug font-semibold text-[var(--text)]">
                            {localized(role as never, 'role', locale)}
                          </span>
                          {role.current ? <Badge tone="success">{t('experience.present')}</Badge> : null}
                          <Badge tone={EMPLOYMENT_TONE[role.employment] ?? 'neutral'}>
                            {role.employment.replace('_', ' ')}
                          </Badge>
                        </span>
                        <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-[var(--text-dim)]">
                          <span className="flex items-center gap-1.5 font-medium text-[var(--accent)]">
                            <Building2 className="h-3.5 w-3.5" />
                            {role.company}
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {role.location}
                          </span>
                          <span className="font-mono text-[11.5px] tabular-nums">
                            {dateRange(role.startDate, role.endDate)} ·{' '}
                            {duration(role.startDate, role.endDate)}
                          </span>
                        </span>
                      </span>
                      <ChevronDown
                        className={`mt-1 h-4 w-4 shrink-0 text-[var(--text-faint)] transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {open ? (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="border-t border-[var(--line)] px-4 py-4 sm:px-5">
                            <p className="text-[14px] leading-relaxed text-[var(--text-muted)]">
                              {localized(role as never, 'summary', locale)}
                            </p>

                            <h4 className="mono-label mt-4">{t('experience.highlights')}</h4>
                            <ul className="mt-2.5 space-y-2">
                              {localizedList(role as never, 'highlights', locale).map((highlight) => (
                                <li
                                  key={highlight}
                                  className="flex gap-2.5 text-[13.5px] leading-relaxed text-[var(--text-dim)]"
                                >
                                  <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-[var(--accent)]" />
                                  {highlight}
                                </li>
                              ))}
                            </ul>

                            {role.metrics.length > 0 ? (
                              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                                {role.metrics.map((metric) => (
                                  <div
                                    key={metric.label}
                                    className="rounded-[8px] border border-[var(--line)] bg-[var(--surface-2)] px-3 py-2"
                                  >
                                    <div className="mono-label truncate">{metric.label}</div>
                                    <div className="mt-0.5 font-mono text-[13px] text-[var(--color-forge-400)]">
                                      {metric.value}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : null}

                            <div className="mt-4 flex flex-wrap items-center gap-1.5">
                              <span className="mono-label mr-1">{t('experience.stack')}</span>
                              {role.stack.map((tech) => (
                                <span key={tech} className="chip">
                                  {tech}
                                </span>
                              ))}
                            </div>

                            {role.companyUrl ? (
                              <a
                                href={role.companyUrl}
                                target="_blank"
                                rel="noreferrer noopener"
                                className="mt-4 inline-flex items-center gap-1.5 font-mono text-[11.5px] tracking-[0.1em] text-[var(--accent)] uppercase transition-opacity hover:opacity-80"
                              >
                                {t('work.repo')}
                                <ArrowUpRight className="h-3 w-3" />
                              </a>
                            ) : null}
                          </div>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </div>
                </li>
              </Reveal>
            );
          })}
        </ol>

        <aside className="lg:sticky lg:top-[96px] lg:self-start">
          <Reveal delay={0.1}>
            <div className="panel rounded-[12px] p-5">
              <h3 className="mono-label">Education & training</h3>
              <ul className="mt-4 space-y-4">
                {education.map((item) => (
                  <li key={item.id} className="border-l-2 border-[var(--color-data-500)] pl-3.5">
                    <div className="font-display text-[14px] leading-snug font-semibold">
                      {item.institution}
                    </div>
                    <div className="mt-1 text-[12.5px] text-[var(--text-dim)]">
                      {item.degree} · {item.field}
                    </div>
                    <div className="mt-1 font-mono text-[11px] text-[var(--text-faint)]">
                      {dateRange(item.startDate, item.endDate)}
                    </div>
                    {item.highlights.length > 0 ? (
                      <ul className="mt-2 space-y-1">
                        {item.highlights.map((h) => (
                          <li key={h} className="text-[12px] leading-snug text-[var(--text-dim)]">
                            — {h}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </aside>
      </div>
    </Section>
  );
}
