'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Download,
  Eraser,
  FileText,
  Gauge,
  Loader2,
  Radar,
  Save,
  Sparkles,
  Target,
  Wand2,
  XCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge, Card, CardBody, CardHeader, CardTitle, Progress, StatTile } from '@/components/ui/card';
import { Field, Input, Textarea } from '@/components/ui/input';
import { ScoreRing } from '@/components/ui/charts';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/controls';
import { Reveal } from '@/components/ui/section';
import { useLocale, SAMPLE_JD } from '@/lib/i18n';
import { clientApi } from '@/lib/data';
import type { Content } from '@/content';
import type { MatchResultPayload } from '@/lib/match-types';

const VERDICT_TONE = { STRONG: 'success', GOOD: 'signal', PARTIAL: 'warning', WEAK: 'danger' } as const;
const PRIORITY_TONE = { critical: 'danger', high: 'warning', medium: 'data' } as const;

/** Offline estimate used only when the API is unreachable — clearly labelled as such. */
function offlineEstimate(jd: string, content: Content) {
  const lower = jd.toLowerCase();
  const terms = content.skills.map((s) => s.name.toLowerCase());
  const corpus = [
    ...content.skills.map((s) => s.name),
    ...content.projects.flatMap((p) => [...p.stack, ...p.tags, p.title]),
    ...content.experience.flatMap((e) => [...e.stack, e.role, e.summary]),
    content.profile.summary,
  ]
    .join(' ')
    .toLowerCase();

  const detected = terms.filter((term) => lower.includes(term) || lower.includes(term.replace('.', '')));
  const matched = detected.filter((term) => corpus.includes(term));
  const coverage = detected.length ? matched.length / detected.length : 0;
  const score = Math.round(coverage * 88);
  return {
    score,
    verdict: (score >= 80
      ? 'STRONG'
      : score >= 65
        ? 'GOOD'
        : score >= 45
          ? 'PARTIAL'
          : 'WEAK') as MatchResultPayload['verdict'],
    coverage,
    similarity: coverage * 0.8,
    seniority: /senior|5\+ years/i.test(jd)
      ? 'Senior'
      : /intern|fresher/i.test(jd)
        ? 'Intern / Fresher'
        : 'Mid-level',
    matched: matched.map((term) => ({
      term,
      weight: 1,
      required: true,
      matched: true,
      evidence: ['Offline keyword estimate'],
    })),
    gaps: detected
      .filter((t) => !matched.includes(t))
      .map((term) => ({
        term,
        priority: 'high' as const,
        reason: 'Not evidenced in the profile.',
        action: `Build a public artifact using ${term}.`,
        resource: {
          label: `${term} docs`,
          url: `https://www.google.com/search?q=${encodeURIComponent(term + ' documentation')}`,
        },
        estimatedWeeks: 4,
      })),
    strengths: [],
    suggestions: [
      'Start the API (npm run dev:api) for the full TF-IDF analysis, tailored bullets and ATS checks.',
    ],
    tailoredBullets: [],
    atsChecks: [],
    roadmap: [],
    engine: 'offline-estimate',
  } satisfies MatchResultPayload;
}

export function CareerLab({ content }: { content: Content }) {
  const { t } = useLocale();
  const [jd, setJd] = useState('');
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<MatchResultPayload | null>(null);
  const [offline, setOffline] = useState(false);
  const [tab, setTab] = useState('overview');

  const canAnalyze = jd.trim().length >= 40;

  async function analyze(save = false) {
    if (!canAnalyze) return toast.error('Paste at least a few lines of the job description');
    setLoading(true);
    try {
      const data = await clientApi<MatchResultPayload>('/career/match', {
        method: 'POST',
        body: JSON.stringify({
          jobDescription: jd,
          company: company || undefined,
          role: role || undefined,
          save,
        }),
      });
      setResult(data);
      setOffline(false);
      setTab('overview');
      if (save) toast.success(t('lab.saved'));
    } catch {
      setResult(offlineEstimate(jd, content));
      setOffline(true);
      setTab('overview');
      toast.message('API offline — showing a local keyword estimate. Start the API for the full analysis.');
    } finally {
      setLoading(false);
    }
  }

  function exportReport() {
    if (!result) return;
    const lines = [
      `# Career match report — ${company || 'Unknown company'} / ${role || result.seniority}`,
      '',
      `Score: ${result.score}/100 (${result.verdict})`,
      `Engine: ${result.engine}`,
      `Weighted coverage: ${(result.coverage * 100).toFixed(1)}%`,
      `TF-IDF similarity: ${result.similarity}`,
      '',
      '## Matched requirements',
      ...result.matched.map(
        (m) => `- ${m.term} (weight ${m.weight}) — ${m.evidence.join('; ') || 'profile corpus'}`,
      ),
      '',
      '## Skill gaps',
      ...result.gaps.map(
        (g) => `- [${g.priority}] ${g.term}: ${g.action} (~${g.estimatedWeeks} weeks) — ${g.resource.url}`,
      ),
      '',
      '## Suggestions',
      ...result.suggestions.map((s) => `- ${s}`),
      '',
      '## Tailored bullets',
      ...result.tailoredBullets.map((b) => `- ${b.tailored}`),
      '',
      '## ATS checks',
      ...result.atsChecks.map((c) => `- [${c.pass ? 'x' : ' '}] ${c.label}: ${c.detail}`),
      '',
      '## Generated roadmap',
      ...result.roadmap.map((r) => `- ${r.quarter}: ${r.title} — ${r.description}`),
      '',
      result.coverLetter ? `## Cover letter\n\n${result.coverLetter}` : '',
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `career-match-${(company || 'report').toLowerCase().replace(/\s+/g, '-')}.md`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Report exported as Markdown');
  }

  const verdictTone = result ? VERDICT_TONE[result.verdict] : 'neutral';

  return (
    <div className="mx-auto max-w-[1400px] px-4 pt-[104px] pb-20 sm:px-6 lg:px-10">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-5 border-b border-[var(--line)] pb-7">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2.5">
              <Radar className="h-4 w-4 text-[var(--color-pulse-400)]" />
              <span className="mono-label !text-[var(--color-pulse-400)]">
                Career intelligence · GitHub-aware
              </span>
            </div>
            <h1 className="mt-3 font-display text-[clamp(2.1rem,5vw,3.4rem)] leading-[1.03] font-bold tracking-[-0.035em]">
              {t('lab.title')}
            </h1>
            <p className="mt-3.5 text-[15px] leading-relaxed text-[var(--text-dim)]">{t('lab.subtitle')}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setJd(SAMPLE_JD);
                setCompany('Northwind Payments');
                setRole('Senior Backend Engineer');
              }}
            >
              <ClipboardList className="h-3.5 w-3.5" />
              {t('lab.sample')}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setJd('');
                setResult(null);
                setCompany('');
                setRole('');
              }}
            >
              <Eraser className="h-3.5 w-3.5" />
              {t('lab.clear')}
            </Button>
          </div>
        </div>
      </Reveal>

      <div className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
        <div className="lg:sticky lg:top-[96px] lg:self-start">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-[var(--accent)]" />
                Job description
              </CardTitle>
              <span className="font-mono text-[10.5px] text-[var(--text-faint)]">{jd.length} chars</span>
            </CardHeader>
            <CardBody className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label={t('lab.company')}>
                  {(props) => (
                    <Input
                      {...props}
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Northwind Payments"
                    />
                  )}
                </Field>
                <Field label={t('lab.role')}>
                  {(props) => (
                    <Input
                      {...props}
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      placeholder="Senior Backend Engineer"
                    />
                  )}
                </Field>
              </div>
              <Field
                label="Description"
                hint="Requirements, stack, seniority and nice-to-haves. Nothing leaves your browser until you press Analyze."
              >
                {(props) => (
                  <Textarea
                    {...props}
                    value={jd}
                    onChange={(e) => setJd(e.target.value)}
                    rows={16}
                    placeholder={t('lab.placeholder')}
                    className="min-h-[320px] font-mono text-[12.5px] leading-relaxed"
                  />
                )}
              </Field>
              <div className="flex flex-wrap gap-2">
                <Button
                  onClick={() => analyze(false)}
                  disabled={!canAnalyze || loading}
                  className="flex-1"
                  data-track="lab-analyze"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
                  {loading ? t('lab.analyzing') : t('lab.analyze')}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => analyze(true)}
                  disabled={!canAnalyze || loading}
                  title={t('lab.save')}
                >
                  <Save className="h-4 w-4" />
                </Button>
              </div>
              {!canAnalyze ? (
                <p className="font-mono text-[11px] text-[var(--text-faint)]">{t('lab.empty')}</p>
              ) : null}
            </CardBody>
          </Card>

          <div className="panel mt-4 rounded-[11px] p-4">
            <h3 className="mono-label">How the score works</h3>
            <ul className="mt-2.5 space-y-1.5 text-[12px] leading-relaxed text-[var(--text-dim)]">
              <li>— Weighted keyword coverage against a curated skill taxonomy (62%).</li>
              <li>— TF-IDF cosine similarity between the posting and your whole profile corpus (28%).</li>
              <li>— Seniority fit against your evidenced experience (10%).</li>
              <li>— Skills marked LEARNING count as gaps, not matches.</li>
              <li>
                — Deterministic and reproducible; an LLM only rewrites the narrative when a key is configured.
              </li>
            </ul>
          </div>
        </div>

        <div>
          <AnimatePresence mode="wait">
            {!result ? (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <Card className="grid min-h-[420px] place-items-center">
                  <CardBody className="text-center">
                    <span className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-[var(--line-strong)] bg-[var(--surface-2)] text-[var(--accent)]">
                      <Target className="h-6 w-6" />
                    </span>
                    <h2 className="mt-4 font-display text-lg font-semibold">No analysis yet</h2>
                    <p className="mx-auto mt-2 max-w-sm text-[13.5px] leading-relaxed text-[var(--text-dim)]">
                      Paste a job description on the left, or load the sample. You will get a match score, the
                      gaps that block you, tailored resume bullets, ATS checks and a roadmap generated from
                      those gaps.
                    </p>
                    <div className="mt-5 flex flex-wrap justify-center gap-2">
                      {[
                        'Match score',
                        'Skill gaps',
                        'Tailored bullets',
                        'ATS checks',
                        'Roadmap',
                        'Cover letter',
                      ].map((item) => (
                        <span key={item} className="chip">
                          {item}
                        </span>
                      ))}
                    </div>
                  </CardBody>
                </Card>
              </motion.div>
            ) : (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                {offline ? (
                  <div className="flex items-start gap-2.5 rounded-[10px] border border-[var(--color-forge-500)] bg-[color-mix(in_srgb,var(--color-forge-500)_10%,transparent)] px-4 py-3">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-forge-400)]" />
                    <p className="text-[12.5px] leading-relaxed text-[var(--text-muted)]">
                      Offline estimate — the API on port 4000 is not reachable. Run{' '}
                      <code className="font-mono text-[var(--accent)]">npm run dev:api</code> for the full
                      TF-IDF engine, ATS checks and tailored bullets.
                    </p>
                  </div>
                ) : null}

                <Card>
                  <CardBody className="flex flex-wrap items-center gap-6">
                    <ScoreRing score={result.score} label={t('lab.score')} size={140} />
                    <div className="min-w-[200px] flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone={verdictTone}>{result.verdict}</Badge>
                        <Badge tone="data">{result.seniority}</Badge>
                        <Badge tone="neutral">{result.engine}</Badge>
                      </div>
                      <h2 className="mt-3 font-display text-xl leading-snug font-semibold">
                        {company || 'Target role'}
                        {role ? ` — ${role}` : ''}
                      </h2>
                      <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        <div>
                          <div className="flex items-baseline justify-between">
                            <span className="mono-label">{t('lab.coverage')}</span>
                            <span className="font-mono text-[12px] text-[var(--accent)] tabular-nums">
                              {Math.round(result.coverage * 100)}%
                            </span>
                          </div>
                          <Progress value={result.coverage * 100} className="mt-1.5" />
                        </div>
                        <div>
                          <div className="flex items-baseline justify-between">
                            <span className="mono-label">{t('lab.similarity')}</span>
                            <span className="font-mono text-[12px] text-[var(--color-data-400)] tabular-nums">
                              {result.similarity.toFixed(3)}
                            </span>
                          </div>
                          <Progress value={result.similarity * 100} tone="data" className="mt-1.5" />
                        </div>
                      </div>
                    </div>
                    <div className="flex w-full gap-2 sm:w-auto sm:flex-col">
                      <Button size="sm" variant="outline" onClick={exportReport}>
                        <Download className="h-3.5 w-3.5" />
                        {t('lab.export')}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => analyze(true)} disabled={loading}>
                        <Save className="h-3.5 w-3.5" />
                        {t('lab.save')}
                      </Button>
                    </div>
                  </CardBody>
                </Card>

                <div className="grid gap-3 sm:grid-cols-3">
                  <StatTile
                    label={t('lab.matched')}
                    value={result.matched.length}
                    hint="Requirements evidenced"
                    tone="verify"
                  />
                  <StatTile
                    label={t('lab.gaps')}
                    value={result.gaps.length}
                    hint={`${result.gaps.filter((g) => g.priority === 'critical').length} critical`}
                    tone="forge"
                  />
                  <StatTile
                    label={t('lab.roadmap')}
                    value={result.roadmap.length}
                    hint="Generated items"
                    tone="data"
                  />
                </div>

                <Tabs value={tab} onValueChange={setTab}>
                  <TabsList className="w-full">
                    <TabsTrigger value="overview">{t('lab.matched')}</TabsTrigger>
                    <TabsTrigger value="gaps">{t('lab.gaps')}</TabsTrigger>
                    <TabsTrigger value="resume">{t('lab.bullets')}</TabsTrigger>
                    <TabsTrigger value="ats">{t('lab.ats')}</TabsTrigger>
                    <TabsTrigger value="roadmap">{t('lab.roadmap')}</TabsTrigger>
                    <TabsTrigger value="cover">{t('lab.cover')}</TabsTrigger>
                  </TabsList>

                  <TabsContent value="overview" className="mt-4 space-y-4">
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-[var(--color-verify-400)]" />
                          {t('lab.matched')}
                        </CardTitle>
                      </CardHeader>
                      <CardBody>
                        {result.matched.length === 0 ? (
                          <p className="text-[13px] text-[var(--text-dim)]">
                            No taxonomy terms matched — this posting may be outside your current domain.
                          </p>
                        ) : (
                          <ul className="grid gap-2 sm:grid-cols-2">
                            {result.matched.map((match) => (
                              <li
                                key={match.term}
                                className="rounded-[9px] border border-[var(--line)] bg-[var(--surface-2)] px-3.5 py-2.5"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-display text-[13.5px] font-semibold">
                                    {match.term}
                                  </span>
                                  <span className="font-mono text-[10.5px] text-[var(--text-faint)]">
                                    w {match.weight}
                                  </span>
                                </div>
                                <p className="mt-1 text-[11.5px] leading-snug text-[var(--text-dim)]">
                                  {match.evidence.length
                                    ? match.evidence.join(' · ')
                                    : 'Present in profile corpus'}
                                </p>
                              </li>
                            ))}
                          </ul>
                        )}
                      </CardBody>
                    </Card>

                    {result.strengths.length > 0 ? (
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2">
                            <Sparkles className="h-4 w-4 text-[var(--color-forge-400)]" />
                            {t('lab.strengths')}
                          </CardTitle>
                        </CardHeader>
                        <CardBody>
                          <ul className="space-y-2">
                            {result.strengths.map((strength) => (
                              <li
                                key={strength.term}
                                className="flex flex-wrap items-baseline gap-2 text-[13px]"
                              >
                                <span className="font-semibold text-[var(--accent)]">{strength.term}</span>
                                <span className="text-[var(--text-dim)]">
                                  {strength.evidence.join(' · ')}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </CardBody>
                      </Card>
                    ) : null}

                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Gauge className="h-4 w-4 text-[var(--color-signal-400)]" />
                          {t('lab.suggestions')}
                        </CardTitle>
                      </CardHeader>
                      <CardBody>
                        <ol className="space-y-2.5">
                          {result.suggestions.map((suggestion, i) => (
                            <li
                              key={i}
                              className="flex gap-3 text-[13.5px] leading-relaxed text-[var(--text-muted)]"
                            >
                              <span className="font-mono text-[11px] text-[var(--accent)]">
                                {String(i + 1).padStart(2, '0')}
                              </span>
                              {suggestion}
                            </li>
                          ))}
                        </ol>
                      </CardBody>
                    </Card>
                  </TabsContent>

                  <TabsContent value="gaps" className="mt-4">
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <AlertTriangle className="h-4 w-4 text-[var(--color-forge-400)]" />
                          {t('lab.gaps')}
                        </CardTitle>
                        <span className="font-mono text-[10.5px] text-[var(--text-faint)]">
                          sorted by weight
                        </span>
                      </CardHeader>
                      <CardBody>
                        {result.gaps.length === 0 ? (
                          <p className="text-[13px] text-[var(--text-dim)]">
                            No gaps detected against the taxonomy — a strong alignment.
                          </p>
                        ) : (
                          <ul className="space-y-3">
                            {result.gaps.map((gap) => (
                              <li
                                key={gap.term}
                                className="rounded-[10px] border border-[var(--line)] bg-[var(--surface-2)] p-4"
                              >
                                <div className="flex flex-wrap items-center gap-2">
                                  <Badge tone={PRIORITY_TONE[gap.priority]}>
                                    {t(`lab.priority.${gap.priority}` as 'lab.priority.critical')}
                                  </Badge>
                                  <span className="font-display text-[15px] font-semibold">{gap.term}</span>
                                  <span className="ml-auto font-mono text-[11px] text-[var(--text-faint)]">
                                    ~{gap.estimatedWeeks} {t('lab.weeks')}
                                  </span>
                                </div>
                                <p className="mt-2 text-[12.5px] text-[var(--text-dim)]">{gap.reason}</p>
                                <p className="mt-1.5 flex gap-2 text-[13px] leading-relaxed text-[var(--text-muted)]">
                                  <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                                  {gap.action}
                                </p>
                                <a
                                  href={gap.resource.url}
                                  target="_blank"
                                  rel="noreferrer noopener"
                                  className="mt-2.5 inline-flex items-center gap-1.5 font-mono text-[11.5px] text-[var(--accent)] hover:opacity-80"
                                >
                                  <BookOpen className="h-3 w-3" />
                                  {gap.resource.label}
                                </a>
                              </li>
                            ))}
                          </ul>
                        )}
                      </CardBody>
                    </Card>
                  </TabsContent>

                  <TabsContent value="resume" className="mt-4">
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-[var(--color-data-400)]" />
                          {t('lab.bullets')}
                        </CardTitle>
                      </CardHeader>
                      <CardBody>
                        {result.tailoredBullets.length === 0 ? (
                          <p className="text-[13px] text-[var(--text-dim)]">
                            No bullets could be tailored offline. Run the API for keyword-aware rewrites of
                            your real experience bullets.
                          </p>
                        ) : (
                          <ul className="space-y-4">
                            {result.tailoredBullets.map((bullet, i) => (
                              <li
                                key={i}
                                className="rounded-[10px] border border-[var(--line)] bg-[var(--surface-2)] p-4"
                              >
                                <p className="text-[12.5px] leading-relaxed text-[var(--text-faint)] line-through decoration-[var(--line-strong)]">
                                  {bullet.original}
                                </p>
                                <p className="mt-2 text-[13.5px] leading-relaxed text-[var(--text)]">
                                  {bullet.tailored}
                                </p>
                                <div className="mt-2.5 flex flex-wrap gap-1.5">
                                  {bullet.keywords.map((keyword) => (
                                    <Badge key={keyword} tone="signal">
                                      {keyword}
                                    </Badge>
                                  ))}
                                </div>
                              </li>
                            ))}
                          </ul>
                        )}
                      </CardBody>
                    </Card>
                  </TabsContent>

                  <TabsContent value="ats" className="mt-4">
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-[var(--color-verify-400)]" />
                          {t('lab.ats')}
                        </CardTitle>
                      </CardHeader>
                      <CardBody>
                        {result.atsChecks.length === 0 ? (
                          <p className="text-[13px] text-[var(--text-dim)]">
                            ATS checks run server-side against the plain-text resume export. Start the API to
                            see them.
                          </p>
                        ) : (
                          <ul className="space-y-2.5">
                            {result.atsChecks.map((check) => (
                              <li key={check.label} className="flex items-start gap-2.5">
                                {check.pass ? (
                                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-verify-400)]" />
                                ) : (
                                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-alert-400)]" />
                                )}
                                <span>
                                  <span className="block text-[13.5px] font-medium text-[var(--text)]">
                                    {check.label}
                                  </span>
                                  <span className="mt-0.5 block text-[12px] text-[var(--text-dim)]">
                                    {check.detail}
                                  </span>
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </CardBody>
                    </Card>
                  </TabsContent>

                  <TabsContent value="roadmap" className="mt-4">
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Target className="h-4 w-4 text-[var(--color-pulse-400)]" />
                          {t('lab.roadmap')}
                        </CardTitle>
                      </CardHeader>
                      <CardBody>
                        {result.roadmap.length === 0 ? (
                          <p className="text-[13px] text-[var(--text-dim)]">
                            No roadmap items — nothing to close.
                          </p>
                        ) : (
                          <ol className="space-y-3">
                            {result.roadmap.map((item) => (
                              <li
                                key={item.title}
                                className="flex gap-3 rounded-[10px] border border-[var(--line)] bg-[var(--surface-2)] p-4"
                              >
                                <Badge tone="data">{item.quarter}</Badge>
                                <span className="min-w-0">
                                  <span className="block font-display text-[14px] font-semibold">
                                    {item.title}
                                  </span>
                                  <span className="mt-1 block text-[12.5px] leading-relaxed text-[var(--text-dim)]">
                                    {item.description}
                                  </span>
                                </span>
                              </li>
                            ))}
                          </ol>
                        )}
                        <p className="mt-4 font-mono text-[11px] text-[var(--text-faint)]">
                          Sign in to the dashboard and use “Add gaps to roadmap” to persist these as real
                          roadmap items.
                        </p>
                      </CardBody>
                    </Card>
                  </TabsContent>

                  <TabsContent value="cover" className="mt-4">
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-[var(--color-forge-400)]" />
                          {t('lab.cover')}
                        </CardTitle>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            if (!result.coverLetter)
                              return toast.message('Cover letters need the API (and optionally an AI key).');
                            navigator.clipboard.writeText(result.coverLetter);
                            toast.success('Copied');
                          }}
                        >
                          Copy
                        </Button>
                      </CardHeader>
                      <CardBody>
                        {result.coverLetter ? (
                          <pre className="font-sans text-[13.5px] leading-relaxed whitespace-pre-wrap text-[var(--text-muted)]">
                            {result.coverLetter}
                          </pre>
                        ) : (
                          <p className="text-[13px] leading-relaxed text-[var(--text-dim)]">
                            Set <code className="font-mono text-[var(--accent)]">AI_API_KEY</code> in .env to
                            generate a tailored cover letter. Without a key the deterministic engine still
                            produces the score, gaps, bullets and roadmap.
                          </p>
                        )}
                      </CardBody>
                    </Card>
                  </TabsContent>
                </Tabs>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
