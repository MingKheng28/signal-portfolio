'use client';

import { motion } from 'framer-motion';
import { CheckCircle2, Circle, Compass, Flag, Rocket, Telescope } from 'lucide-react';
import { Section, Reveal } from '@/components/ui/section';
import { Badge, Progress } from '@/components/ui/card';
import { useLocale } from '@/lib/i18n';
import { formatDate } from '@/lib/utils';
import type { Goal } from '@/content';

const HORIZON_META = {
  SHORT_TERM: { icon: Rocket, tone: 'signal' as const, color: 'var(--color-signal-400)' },
  MID_TERM: { icon: Compass, tone: 'data' as const, color: 'var(--color-data-400)' },
  LONG_TERM: { icon: Telescope, tone: 'pulse' as const, color: 'var(--color-pulse-400)' },
};

export function Goals({ goals }: { goals: Goal[] }) {
  const { t } = useLocale();
  const label: Record<string, string> = {
    SHORT_TERM: t('goals.short'),
    MID_TERM: t('goals.mid'),
    LONG_TERM: t('goals.long'),
  };

  return (
    <Section
      id="goals"
      kicker="Direction"
      title={t('section.goals')}
      tone="pulse"
      intro="What I am optimising for, with dates and milestones attached. A goal without a measurable next step is just a preference."
    >
      <div className="grid gap-4 lg:grid-cols-2">
        {goals.map((goal, i) => {
          const meta = HORIZON_META[goal.horizon] ?? HORIZON_META.SHORT_TERM;
          const Icon = meta.icon;
          const done = goal.milestones.filter((m) => m.done).length;
          return (
            <Reveal key={goal.id} delay={i * 0.06}>
              <motion.article
                whileHover={{ y: -4 }}
                transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                className="panel relative flex h-full flex-col overflow-hidden rounded-[12px] p-5"
              >
                <span
                  className="absolute inset-x-0 top-0 h-[2px]"
                  style={{ background: `linear-gradient(90deg, ${meta.color}, transparent)` }}
                />
                <div className="flex items-start justify-between gap-3">
                  <span
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-[9px] border border-[var(--line)] bg-[var(--surface-2)]"
                    style={{ color: meta.color }}
                  >
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                  <div className="flex flex-col items-end gap-1.5">
                    <Badge tone={meta.tone}>{label[goal.horizon]}</Badge>
                    {goal.targetDate ? (
                      <span className="font-mono text-[10.5px] text-[var(--text-faint)]">
                        <Flag className="mr-1 inline h-3 w-3" />
                        {formatDate(goal.targetDate)}
                      </span>
                    ) : null}
                  </div>
                </div>

                <h3 className="mt-3.5 font-display text-[18px] leading-snug font-semibold">{goal.title}</h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-[var(--text-dim)]">
                  {goal.description}
                </p>

                <div className="mt-4">
                  <div className="flex items-baseline justify-between">
                    <span className="mono-label">{t('roadmap.progress')}</span>
                    <span className="font-mono text-[12px] tabular-nums" style={{ color: meta.color }}>
                      {goal.progress}%
                    </span>
                  </div>
                  <Progress
                    value={goal.progress}
                    tone={meta.tone === 'signal' ? 'signal' : meta.tone === 'data' ? 'data' : 'pulse'}
                    className="mt-1.5"
                  />
                </div>

                <div className="mt-4 border-t border-[var(--line)] pt-3.5">
                  <h4 className="mono-label">
                    {t('goals.milestones')} · {done}/{goal.milestones.length}
                  </h4>
                  <ul className="mt-2.5 space-y-1.5">
                    {goal.milestones.map((milestone) => (
                      <li key={milestone.label} className="flex items-start gap-2 text-[12.5px] leading-snug">
                        {milestone.done ? (
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-verify-400)]" />
                        ) : (
                          <Circle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--text-faint)]" />
                        )}
                        <span
                          className={
                            milestone.done
                              ? 'text-[var(--text-dim)] line-through decoration-[var(--line-strong)]'
                              : 'text-[var(--text-muted)]'
                          }
                        >
                          {milestone.label}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {goal.why ? (
                  <blockquote
                    className="mt-4 border-l-2 pl-3 text-[12.5px] leading-relaxed text-[var(--text-dim)] italic"
                    style={{ borderColor: meta.color }}
                  >
                    <span className="mono-label mb-1 block not-italic">{t('goals.why')}</span>
                    {goal.why}
                  </blockquote>
                ) : null}

                {goal.metrics.length > 0 ? (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {goal.metrics.map((metric) => (
                      <span key={metric.label} className="chip">
                        {metric.label}: <span className="text-[var(--text)]">{metric.value}</span>
                      </span>
                    ))}
                  </div>
                ) : null}
              </motion.article>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
