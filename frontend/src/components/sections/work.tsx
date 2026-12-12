'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Github, Globe, Star, GitFork, Layers } from 'lucide-react';
import { Section } from '@/components/ui/section';
import { Badge } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/controls';
import { ProjectArt } from '@/components/ui/project-art';
import { useLocale } from '@/lib/i18n';
import { localized, type Project } from '@/content';

const STATUS_TONE: Record<string, 'success' | 'warning' | 'neutral' | 'data'> = {
  SHIPPED: 'success',
  IN_PROGRESS: 'warning',
  ARCHIVED: 'neutral',
  CONCEPT: 'data',
};

export function ProjectCard({ project, index = 0 }: { project: Project; index?: number }) {
  const { t, locale } = useLocale();
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.04, 0.3), ease: [0.16, 1, 0.3, 1] }}
      className="panel group relative flex flex-col overflow-hidden rounded-[12px] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--line-strong)] hover:shadow-[0_30px_70px_-40px_var(--glow)]"
    >
      <Link
        href={`/work/${project.slug}`}
        className="relative block aspect-[2/1] overflow-hidden border-b border-[var(--line)]"
      >
        <ProjectArt
          project={project}
          className="h-full w-full transition-transform duration-700 group-hover:scale-[1.06]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-ink-950)] via-transparent to-transparent opacity-70" />
        <div className="absolute top-3 left-3 flex gap-1.5">
          <Badge tone={STATUS_TONE[project.status] ?? 'neutral'}>{project.status.replace('_', ' ')}</Badge>
          {project.featured ? <Badge tone="signal">{t('work.featured')}</Badge> : null}
        </div>
        <div className="absolute right-3 bottom-3 flex items-center gap-2 font-mono text-[10px] text-[var(--color-ink-200)]">
          {project.stars > 0 ? (
            <span className="flex items-center gap-1">
              <Star className="h-3 w-3" />
              {project.stars}
            </span>
          ) : null}
          {project.forks > 0 ? (
            <span className="flex items-center gap-1">
              <GitFork className="h-3 w-3" />
              {project.forks}
            </span>
          ) : null}
          <span className="flex items-center gap-1">
            <Layers className="h-3 w-3" />
            {project.stack.length}
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-display text-[17px] leading-snug font-semibold tracking-tight">
          <Link href={`/work/${project.slug}`} className="transition-colors hover:text-[var(--accent)]">
            {project.title}
          </Link>
        </h3>
        <p className="mt-2 flex-1 text-[13.5px] leading-relaxed text-[var(--text-dim)]">
          {localized(project as never, 'tagline', locale)}
        </p>

        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {project.stack.slice(0, 5).map((tech) => (
            <span key={tech} className="chip">
              {tech}
            </span>
          ))}
          {project.stack.length > 5 ? <span className="chip">+{project.stack.length - 5}</span> : null}
        </div>

        <div className="mt-4 flex items-center gap-2 border-t border-[var(--line)] pt-3.5">
          <Button asChild size="sm" variant="outline" className="flex-1">
            <Link href={`/work/${project.slug}`}>
              {t('work.case')}
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          </Button>
          {project.repoUrl ? (
            <Button asChild size="iconSm" variant="ghost" title={t('work.repo')}>
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={`${project.title} repository`}
              >
                <Github className="h-3.5 w-3.5" />
              </a>
            </Button>
          ) : null}
          {project.liveUrl && project.liveUrl !== '/' ? (
            <Button asChild size="iconSm" variant="ghost" title={t('work.live')}>
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={`${project.title} live site`}
              >
                <Globe className="h-3.5 w-3.5" />
              </a>
            </Button>
          ) : null}
        </div>
      </div>
    </motion.article>
  );
}

export function Work({ projects, limit }: { projects: Project[]; limit?: number }) {
  const { t } = useLocale();
  const [tag, setTag] = useState('all');
  const [sort, setSort] = useState('featured');

  const tags = useMemo(() => ['all', ...new Set(projects.flatMap((p) => p.tags))], [projects]);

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
      kicker={t('section.workKicker')}
      title={t('section.work')}
      tone="data"
      intro="Ten systems, each with the problem it solved and the failure paths it survives. Case studies include the architecture, not just the screenshot."
      aside={
        <div className="flex flex-wrap items-center gap-2">
          <Select
            label={t('work.filter')}
            value={tag}
            onChange={setTag}
            options={tags.map((value) => ({ value, label: value === 'all' ? t('work.all') : value }))}
          />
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
        </div>
      }
    >
      <motion.div layout className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {visible.map((project, i) => (
            <ProjectCard key={project.slug} project={project} index={i} />
          ))}
        </AnimatePresence>
      </motion.div>

      {visible.length === 0 ? (
        <p className="py-12 text-center font-mono text-[13px] text-[var(--text-dim)]">{t('work.empty')}</p>
      ) : null}

      {limit && projects.length > limit ? (
        <div className="mt-8 flex justify-center">
          <Button asChild variant="outline" size="lg">
            <Link href="/work">
              {t('work.all')} ({projects.length})
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      ) : null}
    </Section>
  );
}
