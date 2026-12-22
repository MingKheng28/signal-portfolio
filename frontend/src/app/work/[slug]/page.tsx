import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArrowUpRight, Github, Globe } from 'lucide-react';
import { Card, CardBody, CardHeader, StatTile } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlantPhoto } from '@/components/ui/botanical';
import { Reveal } from '@/components/ui/section';
import { ArchitectureLayers } from '@/components/site/architecture';
import { BackLink } from '@/components/site/page-header';
import { ProjectCard, Stage } from '@/components/sections/work';
import { getContent, getGithubAnalytics, getProject } from '@/lib/data';
import { plantFor } from '@/lib/plants';
import { LDate, LDateRange, LText, T, type DictKey } from '@/lib/i18n';
import { breadcrumbSchema, creativeWorkSchema, jsonLd, pageMeta } from '@/lib/seo';

export const revalidate = 300;

export async function generateStaticParams() {
  const content = await getContent();
  return content.projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return { title: 'Project not found' };
  return pageMeta({
    title: project.title,
    description: project.tagline,
    path: `/work/${project.slug}`,
    type: 'article',
  });
}

function Heading({ k }: { k: DictKey }) {
  return (
    <h2 className="font-display text-[22px]">
      <T k={k} />
    </h2>
  );
}

export default async function CaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [project, content, github] = await Promise.all([
    getProject(slug),
    getContent(),
    getGithubAnalytics(),
  ]);
  if (!project) notFound();
  // Facts come from GitHub itself, never from hand-entered numbers.
  const repo = project.repoUrl
    ? github.repos?.find(
        (r) => r.url.replace(/\/$/, '').toLowerCase() === project.repoUrl!.replace(/\/$/, '').toLowerCase(),
      )
    : undefined;

  const related = content.projects
    .filter((p) => p.slug !== project.slug && p.tags.some((t) => project.tags.includes(t)))
    .slice(0, 3);
  const story = (
    [
      { k: 'work.problem', body: project.problem },
      { k: 'work.solution', body: project.solution },
      { k: 'work.impact', body: project.impact },
    ] as { k: DictKey; body: string }[]
  ).filter((block) => block.body);

  return (
    <div className="mx-auto max-w-[1120px] px-4 pt-[100px] pb-20 sm:px-6">
      {jsonLd(creativeWorkSchema(project, content.profile))}
      {jsonLd(
        breadcrumbSchema([
          { name: 'Home', url: '/' },
          { name: 'Work', url: '/work' },
          { name: project.title, url: `/work/${project.slug}` },
        ]),
      )}

      <BackLink href="/work" k="work.back" />

      <header className="mt-6 grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12">
        <div className="rise-solid min-w-0">
          <Stage status={project.status} className="text-[13.5px] text-[var(--sage-ink)]" />
          <h1 className="mt-2 font-display text-[clamp(2rem,4.6vw,3.1rem)] leading-[1.04] font-bold">
            {project.title}
          </h1>
          <p className="mt-4 text-[16.5px] leading-relaxed text-[var(--text-muted)]">
            <LText of={project} field="tagline" />
          </p>
          <p className="mt-4 text-[13.5px] text-[var(--text-dim)]">
            {project.role}
            {project.startDate ? (
              <span className="mt-0.5 block font-mono text-[12.5px]">
                <LDateRange start={project.startDate} end={project.endDate} />
              </span>
            ) : null}
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {project.liveUrl && project.liveUrl !== '/' ? (
              <Button asChild>
                <a href={project.liveUrl} target="_blank" rel="noreferrer noopener">
                  <Globe className="h-4 w-4" />
                  <T k="work.live" />
                </a>
              </Button>
            ) : null}
            {project.repoUrl ? (
              <Button asChild variant="outline">
                <a href={project.repoUrl} target="_blank" rel="noreferrer noopener">
                  <Github className="h-4 w-4" />
                  <T k="work.repo" />
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </Button>
            ) : null}
          </div>
        </div>

        {project.coverImage ? (
          <div className="relative h-[260px] overflow-hidden rounded-[28px_28px_28px_6px] bg-[var(--plate)] sm:h-[360px]">
            <Image
              src={project.coverImage}
              alt={project.title}
              fill
              priority
              sizes="(min-width: 1024px) 540px, 100vw"
              className="object-cover"
            />
          </div>
        ) : (
          <div className="flex h-[260px] items-end justify-center overflow-hidden rounded-[28px_28px_28px_6px] bg-[var(--plate)] px-8 pt-8 sm:h-[360px]">
            <PlantPhoto name={plantFor(project.order)} priority className="h-full w-full object-bottom" />
          </div>
        )}
      </header>

      {project.metrics.length > 0 ? (
        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          {project.metrics.map((metric) => (
            <StatTile key={metric.label} label={metric.label} value={metric.value} />
          ))}
        </div>
      ) : null}

      <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="min-w-0 space-y-10">
          <Reveal>
            <Heading k="work.overview" />
            <p className="mt-3 max-w-[42rem] text-[15.5px] leading-[1.75] text-[var(--text-muted)]">
              {project.description}
            </p>
            {project.highlights.length > 0 ? (
              <ul className="mt-4 max-w-[42rem] space-y-2">
                {project.highlights.map((highlight) => (
                  <li
                    key={highlight}
                    className="flex gap-2.5 text-[14.5px] leading-relaxed text-[var(--text-muted)]"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-[50%_50%_50%_0] bg-[var(--sage)]"
                    />
                    {highlight}
                  </li>
                ))}
              </ul>
            ) : null}
          </Reveal>

          {story.map((block) => (
            <Reveal key={block.k} className="border-t border-[var(--sage)] pt-6">
              <Heading k={block.k} />
              <p className="mt-3 max-w-[42rem] text-[15.5px] leading-[1.75] text-[var(--text-muted)]">
                {block.body}
              </p>
            </Reveal>
          ))}

          {project.architecture.length > 0 ? (
            <Reveal className="border-t border-[var(--sage)] pt-6">
              <Heading k="work.architecture" />
              <p className="mt-1.5 mb-5 text-[14px] text-[var(--text-dim)]">
                <T k="work.architectureNote" />
              </p>
              <ArchitectureLayers layers={project.architecture} />
            </Reveal>
          ) : null}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-[96px] lg:self-start">
          <Card>
            <CardHeader>
              <h2 className="font-display text-[17px]">
                <T k="work.stack" />
              </h2>
            </CardHeader>
            <CardBody>
              <div className="flex flex-wrap gap-1.5">
                {[...new Set([...project.stack, ...project.tags])].map((item) => (
                  <span key={item} className="chip">
                    {item}
                  </span>
                ))}
              </div>
            </CardBody>
          </Card>
          {repo ? (
            <Card>
              <CardHeader>
                <h2 className="font-display text-[17px]">
                  <T k="work.facts" />
                </h2>
              </CardHeader>
              <CardBody>
                <dl className="space-y-2.5 text-[13.5px]">
                  {(
                    [
                      ['work.language', repo.language || '—'],
                      ['github.pushed', repo.pushedAt ? <LDate key="d" value={repo.pushedAt} /> : '—'],
                      ...(repo.stars > 0 ? [['github.stars', repo.stars]] : []),
                      ...(repo.forks > 0 ? [['github.forks', repo.forks]] : []),
                    ] as [DictKey, React.ReactNode][]
                  ).map(([k, value]) => (
                    <div key={k} className="flex justify-between gap-3">
                      <dt className="text-[var(--text-dim)]">
                        <T k={k} />
                      </dt>
                      <dd className="font-mono text-[13px]">{value}</dd>
                    </div>
                  ))}
                </dl>
              </CardBody>
            </Card>
          ) : null}
        </aside>
      </div>

      {related.length > 0 ? (
        <section className="mt-16 border-t border-[var(--line-strong)] pt-9">
          <Heading k="work.related" />
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item, i) => (
              <ProjectCard key={item.slug} project={item} index={i} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
