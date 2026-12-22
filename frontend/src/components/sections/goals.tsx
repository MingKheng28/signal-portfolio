'use client';

import { CheckCircle2, Circle } from 'lucide-react';
import { Section, Reveal } from '@/components/ui/section';
import { Progress } from '@/components/ui/card';
import { useLocale } from '@/lib/i18n';
import { formatDate } from '@/lib/utils';
import type { Goal } from '@/content';

export function Goals({ goals }: { goals: Goal[] }) {
  const { t, dateLocale } = useLocale();
  const horizon: Record<string, string> = {
    SHORT_TERM: t('goals.short'),
    MID_TERM: t('goals.mid'),
    LONG_TERM: t('goals.long'),
  };

  return (
    <Section id="goals" kicker={t('section.goalsKicker')} title={t('section.goals')} intro={t('goals.intro')}>
      <div className="grid gap-5 lg:grid-cols-2">
        {goals.map((goal, i) => {
          const done = goal.milestones.filter((m) => m.done).length;
          return (
            <Reveal key={goal.id} delay={(i % 2) * 0.06}>
              <article className="panel flex h-full flex-col rounded-[var(--radius-leaf)] p-5 sm:p-6">
                <p className="flex items-baseline justify-between gap-3 text-[13px] text-[var(--sage-ink)]">
                  {horizon[goal.horizon]}
                  {goal.targetDate ? (
                    <span className="font-mono text-[12.5px] text-[var(--text-dim)]">
                      {formatDate(goal.targetDate, dateLocale)}
                    </span>
                  ) : null}
                </p>
                <h3 className="mt-2 font-display text-[19px] leading-snug" lang="en">
                  {goal.title}
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[var(--text-muted)]" lang="en">
                  {goal.description}
                </p>

                <div className="mt-4 flex items-center gap-3">
                  <Progress value={goal.progress} label={`${goal.title}: ${t('roadmap.progress')}`} />
                  <span className="font-mono text-[12.5px] text-[var(--text-dim)] tabular-nums">
                    {goal.progress}%
                  </span>
                </div>

                <h4 className="mt-5 text-[13px] text-[var(--sage-ink)]">
                  {t('goals.milestones')}{' '}
                  <span className="font-mono">
                    {done}/{goal.milestones.length}
                  </span>
                </h4>
                <ul className="mt-2 space-y-1.5" lang="en">
                  {goal.milestones.map((milestone) => (
                    <li
                      key={milestone.label}
                      className="flex items-start gap-2 text-[13.5px] leading-snug text-[var(--text-muted)]"
                    >
                      {milestone.done ? (
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--success-ink)]" />
                      ) : (
                        <Circle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--text-faint)]" />
                      )}
                      <span>
                        {milestone.label}
                        {milestone.done ? <span className="sr-only">, {t('roadmap.DONE')}</span> : null}
                      </span>
                    </li>
                  ))}
                </ul>

                {goal.why ? (
                  <div className="mt-5 border-t border-[var(--line)] pt-4">
                    <h4 className="text-[13px] text-[var(--sage-ink)]">{t('goals.why')}</h4>
                    <p className="mt-1 text-[13.5px] leading-relaxed text-[var(--text-dim)]" lang="en">
                      {goal.why}
                    </p>
                  </div>
                ) : null}

                {goal.metrics.length > 0 ? (
                  <ul className="mt-4 flex flex-wrap gap-2" lang="en">
                    {goal.metrics.map((metric) => (
                      <li key={metric.label} className="chip">
                        {metric.label} <span className="font-mono text-[var(--text)]">{metric.value}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </article>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
