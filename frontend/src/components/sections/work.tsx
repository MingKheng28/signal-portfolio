'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Github, Globe } from 'lucide-react';
import { Ledge, Wall } from '@/components/garden/plant';
import { Section } from '@/components/ui/section';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/controls';
import { PlantPhoto } from '@/components/ui/botanical';
import { useLocale, type DictKey } from '@/lib/i18n';
import { plantFor } from '@/lib/plants';
import { cn } from '@/lib/utils';
import { localized, type Project } from '@/content';

/** Growth stage for a project status; the wording carries the plain status too. */
export function Stage({ status, className }: { status: Project['status']; className?: string }) {
  const { t } = useLocale();
  return (
    <span className={cn('text-[12.5px] text-[var(--text-dim)]', className)}>
      {t(`stage.${status}` as DictKey)}
    </span>
  );
}

/** Stands in for a project that has no screenshot. */
function PlantJar({ project, index, large }: { project: Project; index: number; large: boolean }) {
  return (
    <>
      {large ? (
        <>
          <PlantPhoto name="calathea-2" className="jar-plant bottom-[14%] left-[-7%] w-[46%]" />
          <PlantPhoto name="anthurium-3" className="jar-plant right-[-9%] bottom-[13%] w-[60%]" />
        </>
      ) : null}
      <PlantPhoto
        name={plantFor(project.order)}
        className={cn(
          'jar-plant jar-lead inset-x-0 mx-auto object-bottom',
          large ? 'bottom-[10%] h-[80%] w-[78%]' : 'bottom-[13%] h-[78%] w-[86%]',
        )}
      />
      <Image
        src="/garden/ledges/moss.webp"
        alt=""
        width={2400}
        height={800}
        sizes={large ? '1100px' : '760px'}
        className="jar-moss"
        style={{ left: `${-(((index * 37) % 60) + (large ? 10 : 20))}%` }}
      />
    </>
  );
}

export function ProjectCard({
  project,
  index = 0,
  large = false,
}: {
  project: Project;
  index?: number;
  /** The lead project: twice the width and height of the others. */
  large?: boolean;
}) {
  const { t, locale } = useLocale();
  const shown = large ? 6 : 3;
  return (
    <motion.article
      layout
      data-reveal
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.6, delay: Math.min(index * 0.05, 0.25), ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-[22px_22px_22px_5px] bg-[var(--surface)] shadow-[var(--shadow-instrument)] transition-shadow duration-300 hover:shadow-[var(--shadow-lift)]',
        large && 'sm:col-span-2 lg:row-span-2',
      )}
    >
      <div
        className={cn(
          project.coverImage ? 'relative overflow-hidden bg-[var(--plate)]' : 'jar',
          large ? 'min-h-[250px] flex-1 lg:min-h-[400px]' : 'h-[190px]',
        )}
      >
        {project.coverImage ? (
          <Image
            src={project.coverImage}
            alt=""
            fill
            sizes={
              large
                ? '(min-width: 1024px) 720px, 100vw'
                : '(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw'
            }
            className={cn(
              'object-cover transition-transform duration-700 ease-out group-focus-within:scale-[1.03] group-hover:scale-[1.03]',
              large ? 'object-center' : 'object-top',
            )}
          />
        ) : (
          <PlantJar project={project} index={index} large={large} />
        )}
      </div>

      <div className={cn('flex flex-col p-5', large ? 'sm:p-7' : 'flex-1')}>
        <h3
          className={cn(
            'font-display leading-snug',
            large ? 'text-[clamp(1.5rem,3vw,2.1rem)]' : 'text-[20px]',
          )}
        >
          <Link
            href={`/work/${project.slug}`}
            className="transition-colors group-hover:text-[var(--accent)] after:absolute after:inset-0"
          >
            {project.title}
          </Link>
        </h3>
        <p className={cn('mt-1 text-[var(--text-dim)]', large ? 'text-[16px]' : 'truncate text-[14px]')}>
          {localized(project as never, 'tagline', locale)}
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {project.stack.slice(0, shown).map((tech) => (
            <span key={tech} className="chip">
              {tech}
            </span>
          ))}
          {project.stack.length > shown ? (
            <span className="chip">+{project.stack.length - shown}</span>
          ) : null}
        </div>

        <dl className="mt-3.5 flex flex-wrap gap-x-5 gap-y-1">
          {project.metrics.slice(0, 2).map((metric) => (
            <div key={metric.label}>
              <dt className="text-[12px] text-[var(--text-dim)]">{metric.label}</dt>
              <dd className="font-mono text-[12.5px] text-[var(--text)] tabular-nums">{metric.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-auto flex items-center justify-between gap-3 pt-3.5">
          <Stage status={project.status} />
          {/* Above the card-wide link */}
          <div className="relative z-10 flex shrink-0 gap-1">
            {project.repoUrl ? (
              <Button asChild size="icon" variant="ghost" title={t('work.repo')}>
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={`${project.title}: ${t('work.repo')}`}
                >
                  <Github className="h-3.5 w-3.5" />
                </a>
              </Button>
            ) : null}
            {project.liveUrl && project.liveUrl !== '/' ? (
              <Button asChild size="icon" variant="ghost" title={t('work.live')}>
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={`${project.title}: ${t('work.live')}`}
                >
                  <Globe className="h-3.5 w-3.5" />
                </a>
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export function Work({
  projects,
  limit,
  heading = 'h2',
}: {
  projects: Project[];
  limit?: number;
  heading?: 'h1' | 'h2';
}) {
  const { t } = useLocale();
  const [tag, setTag] = useState('all');
  const [sort, setSort] = useState('featured');

  const tags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const value of projects.flatMap((p) => p.tags)) counts.set(value, (counts.get(value) ?? 0) + 1);
    // The homepage shows only tags that group projects; /work lists every tag.
    return ['all', ...[...counts].filter(([, n]) => !limit || n > 1).map(([value]) => value)];
  }, [projects, limit]);

  const visible = useMemo(() => {
    let list = tag === 'all' ? projects : projects.filter((p) => p.tags.includes(tag));
    list = [...list].sort((a, b) => {
      if (sort === 'name') return a.title.localeCompare(b.title);
      if (sort === 'recent')
        return (
          new Date(b.endDate ?? b.startDate ?? 0).getTime() -
          new Date(a.endDate ?? a.startDate ?? 0).getTime()
        );
      return Number(b.featured) - Number(a.featured) || a.order - b.order;
    });
    return limit ? list.slice(0, limit) : list;
  }, [projects, tag, sort, limit]);

  return (
    <Section
      id="work"
      heading={heading}
      kicker={t('section.workKicker')}
      title={t('section.work')}
      intro={t('work.intro')}
      scenery={
        limit ? (
          <>
            <Ledge name="fern" />
            <Wall name="work" />
          </>
        ) : undefined
      }
      aside={
        <div className="flex flex-wrap items-center gap-2">
          {limit && projects.length > limit ? (
            <Button asChild size="sm" variant="outline">
              <Link href="/work">
                {t('work.all')} ({projects.length})
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Button>
          ) : null}
          {/* The homepage shows the three featured projects; sorting and filters live on /work. */}
          {limit ? null : (
            <Select
              label={t('work.sort')}
              value={sort}
              onChange={setSort}
              options={[
                { value: 'featured', label: t('work.sortFeatured') },
                { value: 'recent', label: t('work.sortRecent') },
                { value: 'name', label: t('work.sortName') },
              ]}
            />
          )}
        </div>
      }
    >
      {limit ? null : (
        <div role="group" aria-label={t('work.filter')} className="mb-6 flex flex-wrap gap-2">
          {tags.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={tag === value}
              onClick={() => setTag(value)}
              className={cn(
                'rounded-full border px-3 py-1 text-[13px] transition-colors duration-200',
                tag === value
                  ? 'border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_10%,var(--surface))] text-[var(--accent)]'
                  : 'border-[var(--line-strong)] text-[var(--text-dim)] hover:border-[var(--accent)] hover:text-[var(--accent)]',
              )}
            >
              {value === 'all' ? t('work.all') : value}
            </button>
          ))}
        </div>
      )}

      <motion.div layout className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {visible.map((project, i) => (
            <ProjectCard
              key={project.slug}
              project={project}
              index={i}
              large={Boolean(limit) && i === 0 && visible.length > 2}
            />
          ))}
        </AnimatePresence>
      </motion.div>

      {visible.length === 0 ? (
        <p className="py-12 text-center text-[14px] text-[var(--text-dim)]">{t('work.empty')}</p>
      ) : null}
    </Section>
  );
}
