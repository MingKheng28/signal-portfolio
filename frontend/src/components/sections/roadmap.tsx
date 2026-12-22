'use client';

import { useMemo, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { Section, Reveal } from '@/components/ui/section';
import { Badge, Progress } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/controls';
import { useLocale, type DictKey } from '@/lib/i18n';
import type { RoadmapItem } from '@/content';

const STATUS_TONE: Record<string, 'success' | 'warning' | 'data' | 'neutral'> = {
  DONE: 'success',
  IN_PROGRESS: 'warning',
  PLANNED: 'data',
  PAUSED: 'neutral',
};

export function Roadmap({ items, heading }: { items: RoadmapItem[]; heading?: 'h1' | 'h2' }) {
  const { t } = useLocale();
  const [quarter, setQuarter] = useState('all');

  const quarters = useMemo(() => ['all', ...new Set(items.map((i) => i.quarter))], [items]);
  const visible = quarter === 'all' ? items : items.filter((i) => i.quarter === quarter);
  const overall = Math.round(items.reduce((a, b) => a + b.progress, 0) / Math.max(items.length, 1));

  return (
    <Section
      id="roadmap"
      heading={heading}
      kicker={t('section.roadmapKicker')}
      title={t(heading === 'h1' ? 'roadmap.pageTitle' : 'section.roadmap')}
      intro={t('roadmap.intro')}
      aside={
        <div className="w-44">
          <div className="flex items-baseline justify-between text-[13px] text-[var(--text-dim)]">
            {t('roadmap.overall')}
            <span className="font-mono text-[var(--text)] tabular-nums">{overall}%</span>
          </div>
          <Progress value={overall} className="mt-2" label={t('roadmap.overall')} />
        </div>
      }
    >
      <Tabs value={quarter} onValueChange={setQuarter} className="mb-2">
        <TabsList>
          {quarters.map((q) => (
            <TabsTrigger key={q} value={q}>
              {q === 'all' ? t('roadmap.allQuarters') : q}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {visible.map((item) => (
        <Reveal key={item.id}>
          <article className="grid gap-x-10 gap-y-4 border-b border-[var(--line)] py-7 md:grid-cols-[170px_minmax(0,1fr)]">
            <div>
              <p className="font-mono text-[13px] text-[var(--text-dim)]">{item.quarter}</p>
              <Badge tone={STATUS_TONE[item.status] ?? 'neutral'} className="mt-2">
                {t(`roadmap.${item.status}` as DictKey)}
              </Badge>
              <div className="mt-4 flex items-baseline justify-between text-[12.5px] text-[var(--text-dim)]">
                {t('roadmap.progress')}
                <span className="font-mono tabular-nums">{item.progress}%</span>
              </div>
              <Progress
                value={item.progress}
                className="mt-1.5"
                label={`${item.title}: ${t('roadmap.progress')}`}
              />
            </div>
            <div className="min-w-0" lang="en">
              <h3 className="font-display text-[19px] leading-snug">{item.title}</h3>
              <p className="mt-1.5 max-w-[42rem] text-[14.5px] leading-relaxed text-[var(--text-muted)]">
                {item.description}
              </p>
              <div className="mt-4 grid gap-5 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
                <div>
                  <h4 className="text-[13px] text-[var(--sage-ink)]">{t('roadmap.outcomes')}</h4>
                  <ul className="mt-1.5 space-y-1">
                    {item.outcomes.map((outcome) => (
                      <li key={outcome} className="text-[13.5px] leading-relaxed text-[var(--text-dim)]">
                        {outcome}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-[13px] text-[var(--sage-ink)]">{t('roadmap.resources')}</h4>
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
                      className="link-underline mt-2.5 mr-4 inline-flex min-h-6 items-center gap-1.5 text-[13px] text-[var(--accent)]"
                    >
                      {resource.label}
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </article>
        </Reveal>
      ))}
    </Section>
  );
}
