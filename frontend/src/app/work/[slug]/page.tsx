import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, Github, Globe } from 'lucide-react';
import { Badge, Card, CardBody, CardHeader, CardTitle, StatTile } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Reveal } from '@/components/ui/section';
import { ProjectArt } from '@/components/ui/project-art';
import { ProjectCard } from '@/components/sections/work';
import { getContent, getProject } from '@/lib/data';
import { breadcrumbSchema, creativeWorkSchema, jsonLd } from '@/lib/seo';
import { dateRange } from '@/lib/utils';

export const revalidate = 300;

export async function generateStaticParams() {
  const content = await getContent();
  return content.projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return { title: 'Project not found' };
  return {
    title: `${project.title} — case study`,
    description: project.tagline,
    alternates: { canonical: `/work/${project.slug}` },
    openGraph: { title: project.title, description: project.tagline, type: 'article' },
  };
}

export default async function CaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [project, content] = await Promise.all([getProject(slug), getContent()]);
  if (!project) notFound();

  const related = content.projects
    .filter((p) => p.slug !== project.slug && p.tags.some((t) => project.tags.includes(t)))
    .slice(0, 3);

  return (
    <div className="pt-[104px]">
      {jsonLd(creativeWorkSchema(project, content.profile))}
      {jsonLd(
        breadcrumbSchema([
          { name: 'Home', url: '/' },
          { name: 'Work', url: '/work' },
          { name: project.title, url: `/work/${project.slug}` },
        ]),
      )}

      <div className="mx-auto max-w-[1100px] px-4 sm:px-6 lg:px-10">
        <Link
          href="/work"
          className="inline-flex items-center gap-1.5 font-mono text-[11.5px] tracking-[0.1em] text-[var(--text-dim)] uppercase transition-colors hover:text-[var(--accent)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All work
        </Link>

        <Reveal>
          <header className="mt-6">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                tone={
                  project.status === 'SHIPPED'
                    ? 'success'
                    : project.status === 'IN_PROGRESS'
                      ? 'warning'
                      : 'data'
                }
              >
                {project.status.replace('_', ' ')}
              </Badge>
              {project.tags.map((tag) => (
                <span key={tag} className="chip">
                  {tag}
                </span>
              ))}
            </div>
            <h1 className="mt-4 font-display text-[clamp(2.1rem,5.4vw,3.6rem)] leading-[1.03] font-bold tracking-[-0.035em]">
              {project.title}
            </h1>
            <p className="mt-4 max-w-2xl text-[16.5px] leading-relaxed text-[var(--text-muted)]">
              {project.tagline}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[11.5px] text-[var(--text-faint)]">
              <span>{project.role}</span>
              <span>{dateRange(project.startDate, project.endDate)}</span>
              {project.language ? <span className="text-[var(--accent)]">{project.language}</span> : null}
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              {project.repoUrl ? (
                <Button asChild variant="outline" size="sm">
                  <a href={project.repoUrl} target="_blank" rel="noreferrer noopener">
                    <Github className="h-3.5 w-3.5" />
                    Repository
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                </Button>
              ) : null}
              {project.liveUrl && project.liveUrl !== '/' ? (
                <Button asChild size="sm">
                  <a href={project.liveUrl} target="_blank" rel="noreferrer noopener">
                    <Globe className="h-3.5 w-3.5" />
                    Live site
                  </a>
                </Button>
              ) : null}
            </div>
          </header>
        </Reveal>

        <Reveal delay={0.06}>
          <div className="mt-9 overflow-hidden rounded-[14px] border border-[var(--line-strong)]">
            <ProjectArt project={project} className="aspect-[2/1] w-full" />
          </div>
        </Reveal>

        {project.metrics.length > 0 ? (
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {project.metrics.map((metric, i) => (
              <StatTile
                key={metric.label}
                label={metric.label}
                value={metric.value}
                tone={['signal', 'forge', 'data'][i % 3]}
              />
            ))}
          </div>
        ) : null}

        <div className="mt-10 grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-5">
            {[
              { title: 'Problem', body: project.problem, color: 'var(--color-alert-400)' },
              { title: 'Approach', body: project.solution, color: 'var(--color-signal-400)' },
              { title: 'Outcome', body: project.impact, color: 'var(--color-verify-400)' },
            ]
              .filter((block) => block.body)
              .map((block, i) => (
                <Reveal key={block.title} delay={i * 0.05}>
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ background: block.color, boxShadow: `0 0 8px ${block.color}` }}
                        />
                        {block.title}
                      </CardTitle>
                    </CardHeader>
                    <CardBody>
                      <p className="text-[14.5px] leading-[1.75] text-[var(--text-muted)]">{block.body}</p>
                    </CardBody>
                  </Card>
                </Reveal>
              ))}

            <Reveal>
              <Card>
                <CardHeader>
                  <CardTitle>Overview</CardTitle>
                </CardHeader>
                <CardBody>
                  <p className="text-[14.5px] leading-[1.75] text-[var(--text-muted)]">
                    {project.description}
                  </p>
                  {project.highlights.length > 0 ? (
                    <ul className="mt-4 space-y-2">
                      {project.highlights.map((highlight) => (
                        <li
                          key={highlight}
                          className="flex gap-2.5 text-[13.5px] leading-relaxed text-[var(--text-dim)]"
                        >
                          <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-[var(--accent)]" />
                          {highlight}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </CardBody>
              </Card>
            </Reveal>

            {project.architecture.length > 0 ? (
              <Reveal>
                <Card>
                  <CardHeader>
                    <CardTitle>Architecture</CardTitle>
                  </CardHeader>
                  <CardBody>
                    <ol className="space-y-0">
                      {project.architecture.map((layer, i) => (
                        <li key={layer.layer} className="relative flex gap-4 pb-5 last:pb-0">
                          {i < project.architecture.length - 1 ? (
                            <span className="absolute top-7 left-[13px] h-full w-px bg-[var(--line)]" />
                          ) : null}
                          <span className="relative z-10 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-[var(--line-strong)] bg-[var(--surface-2)] font-mono text-[10.5px] text-[var(--accent)]">
                            {i + 1}
                          </span>
                          <span className="min-w-0 pt-0.5">
                            <span className="block font-display text-[14px] font-semibold">
                              {layer.layer}
                            </span>
                            <span className="mt-1 block text-[13px] leading-relaxed text-[var(--text-dim)]">
                              {layer.detail}
                            </span>
                          </span>
                        </li>
                      ))}
                    </ol>
                  </CardBody>
                </Card>
              </Reveal>
            ) : null}
          </div>

          <aside className="space-y-4 lg:sticky lg:top-[96px] lg:self-start">
            <Card>
              <CardHeader>
                <CardTitle>Stack</CardTitle>
              </CardHeader>
              <CardBody>
                <div className="flex flex-wrap gap-1.5">
                  {project.stack.map((tech) => (
                    <span key={tech} className="chip">
                      {tech}
                    </span>
                  ))}
                </div>
              </CardBody>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Repository signals</CardTitle>
              </CardHeader>
              <CardBody className="space-y-2.5 text-[13px]">
                <div className="flex justify-between">
                  <span className="text-[var(--text-dim)]">Stars</span>
                  <span className="font-mono">{project.stars}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-dim)]">Forks</span>
                  <span className="font-mono">{project.forks}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-dim)]">Language</span>
                  <span className="font-mono">{project.language ?? '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-dim)]">Status</span>
                  <span className="font-mono">{project.status}</span>
                </div>
              </CardBody>
            </Card>
          </aside>
        </div>

        {related.length > 0 ? (
          <section className="mt-14 border-t border-[var(--line)] pt-9">
            <h2 className="font-display text-xl font-semibold tracking-tight">Related systems</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item, i) => (
                <ProjectCard key={item.slug} project={item} index={i} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
      <div className="h-20" />
    </div>
  );
}
