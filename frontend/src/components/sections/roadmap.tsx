'use client';

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { BookMarked, CheckCircle2, Circle, ExternalLink, PauseCircle, Target } from 'lucide-react';
import { Section, Reveal } from '@/components/ui/section';
import { Badge, Progress } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/controls';
import { useLocale } from '@/lib/i18n';
import type { RoadmapItem } from '@/content';

const STATUS_META: Record<
  string,
  { tone: 'success' | 'warning' | 'data' | 'neutral'; icon: React.ComponentType<{ className?: string }> }
> = {
  DONE: { tone: 'success', icon: CheckCircle2 },
  IN_PROGRESS: { tone: 'warning', icon: Target },
  PLANNED: { tone: 'data', icon: Circle },
  PAUSED: { tone: 'neutral', icon: PauseCircle },
};

export function Roadmap({ items }: { items: RoadmapItem[] }) {
  const { t } = useLocale();
  const [quarter, setQuarter] = useState('all');

  const quarters = useMemo(() => ['all', ...new Set(items.map((i) => i.quarter))], [items]);
  const visible = quarter === 'all' ? items : items.filter((i) => i.quarter === quarter);
  const overall = Math.round(items.reduce((a, b) => a + b.progress, 0) / Math.max(items.length, 1));

  return (
    <Section
      id="roadmap"
      kicker={t('section.roadmapKicker')}
      title={t('section.roadmap')}
      tone="data"
      intro="A public commitment device: every item has a definition of done, a target quarter and a resource. Progress is updated as the work lands."
      aside={
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="mono-label">Overall</div>
            <div className="font-display text-2xl font-bold text-[var(--color-data-400)] tabular-nums">
              {overall}%
            </div>
          </div>
          <div className="w-28">
            <Progress value={overall} tone="data" />
          </div>
        </div>
      }
    >
      <Tabs value={quarter} onValueChange={setQuarter} className="mb-6">
        <TabsList>
          {quarters.map((q) => (
            <TabsTrigger key={q} value={q}>
              {q === 'all' ? 'All quarters' : q}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="relative space-y-4 border-l border-[var(--line)] pl-6 sm:pl-8">
        {visible.map((item, i) => {
          const meta = STATUS_META[item.status] ?? STATUS_META.PLANNED!;
          const Icon = meta.icon;
          return (
            <Reveal key={item.id} delay={i * 0.05}>
              <article className="panel relative overflow-hidden rounded-[11px] p-4 sm:p-5">
                <span className="absolute top-6 -left-[31px] h-3 w-3 rounded-full border-2 border-[var(--color-data-400)] bg-[var(--bg)] sm:-left-[39px]" />
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="data">{item.quarter}</Badge>
                      <Badge tone={meta.tone}>
                        <Icon className="h-3 w-3" />
                        {item.status.replace('_', ' ')}
                      </Badge>
                      <span className="chip">{item.category}</span>
                    </div>
                    <h3 className="mt-2.5 font-display text-[17px] leading-snug font-semibold">
                      {item.title}
                    </h3>
                    <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-[var(--text-dim)]">
                      {item.description}
                    </p>
                  </div>
                  <div className="w-full shrink-0 sm:w-40">
                    <div className="flex items-baseline justify-between">
                      <span className="mono-label">{t('roadmap.progress')}</span>
                      <span className="font-mono text-[12px] text-[var(--color-data-400)] tabular-nums">
                        {item.progress}%
                      </span>
                    </div>
                    <Progress
                      value={item.progress}
                      tone={item.status === 'DONE' ? 'success' : 'data'}
                      className="mt-1.5"
                    />
                  </div>
                </div>

                <div className="mt-4 grid gap-4 border-t border-[var(--line)] pt-3.5 sm:grid-cols-2">
                  <div>
                    <h4 className="mono-label">{t('roadmap.outcomes')}</h4>
                    <ul className="mt-2 space-y-1.5">
                      {item.outcomes.map((outcome) => (
                        <li
                          key={outcome}
                          className="flex items-start gap-2 text-[12.5px] leading-snug text-[var(--text-dim)]"
                        >
                          <CheckCircle2
                            className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${item.progress >= 100 ? 'text-[var(--color-verify-400)]' : 'text-[var(--text-faint)]'}`}
                          />
                          {outcome}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="mono-label">{t('roadmap.resources')}</h4>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {item.skills.map((skill) => (
                        <span key={skill} className="chip">
                          {skill}
                        </span>
                      ))}
                    </div>
                    {item.resources.map((resource) => (
                      <a
                        key={resource.url}
                        href={resource.url}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="mt-2 inline-flex items-center gap-1.5 font-mono text-[11.5px] text-[var(--accent)] transition-opacity hover:opacity-80"
                      >
                        <BookMarked className="h-3 w-3" />
                        {resource.label}
                        <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    ))}
                  </div>
                </div>

                <motion.div
                  className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[var(--color-data-400)] to-transparent"
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 0.5 }}
                  viewport={{ once: true }}
                />
              </article>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
