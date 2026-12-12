'use client';

import { Award, BadgeCheck, CalendarClock, ExternalLink } from 'lucide-react';
import { Section, Reveal } from '@/components/ui/section';
import { Badge } from '@/components/ui/card';
import { useLocale } from '@/lib/i18n';
import { formatDate } from '@/lib/utils';
import type { Certification } from '@/content';

export function Certifications({ certifications }: { certifications: Certification[] }) {
  const { t } = useLocale();
  const now = Date.now();

  return (
    <Section
      id="certifications"
      kicker="Credentials"
      title={t('section.certifications')}
      tone="forge"
      intro="Earned credentials and the ones deliberately scheduled — a roadmap item with a date is a commitment, not a wish."
    >
      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {certifications.map((cert, i) => {
          const planned = new Date(cert.issuedAt).getTime() > now;
          return (
            <Reveal key={cert.id} delay={i * 0.06}>
              <article className="panel group relative flex h-full flex-col overflow-hidden rounded-[11px] p-4 transition-all duration-300 hover:-translate-y-1">
                <span
                  className="absolute inset-x-0 top-0 h-[2px]"
                  style={{ background: planned ? 'var(--color-data-400)' : 'var(--color-forge-400)' }}
                />
                <div className="flex items-start justify-between gap-3">
                  <span
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-[8px] border border-[var(--line)] bg-[var(--surface-2)]"
                    style={{ color: planned ? 'var(--color-data-400)' : 'var(--color-forge-400)' }}
                  >
                    {planned ? <CalendarClock className="h-4 w-4" /> : <Award className="h-4 w-4" />}
                  </span>
                  <Badge tone={planned ? 'data' : 'warning'}>
                    {planned ? t('certifications.planned') : 'Earned'}
                  </Badge>
                </div>

                <h3 className="mt-3 font-display text-[14.5px] leading-snug font-semibold">{cert.name}</h3>
                <p className="mt-1.5 text-[12.5px] text-[var(--text-dim)]">{cert.issuer}</p>

                <div className="mt-3 flex items-center gap-1.5 font-mono text-[11px] text-[var(--text-faint)]">
                  <BadgeCheck className="h-3 w-3" />
                  {t('certifications.issued')} {formatDate(cert.issuedAt)}
                </div>

                {cert.skills.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {cert.skills.map((skill) => (
                      <span key={skill} className="chip">
                        {skill}
                      </span>
                    ))}
                  </div>
                ) : null}

                {cert.credentialUrl ? (
                  <a
                    href={cert.credentialUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="mt-auto inline-flex items-center gap-1.5 pt-4 font-mono text-[11px] tracking-[0.1em] text-[var(--accent)] uppercase transition-opacity hover:opacity-80"
                  >
                    {t('certifications.credential')}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ) : (
                  <span className="mt-auto pt-4 font-mono text-[10.5px] text-[var(--text-faint)]">
                    {cert.credentialId || '—'}
                  </span>
                )}
              </article>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
