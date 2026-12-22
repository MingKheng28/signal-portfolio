'use client';

import { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { toast } from 'sonner';
import {
  Activity,
  BarChart3,
  Database,
  Eye,
  FileText,
  Github,
  Image as ImageIcon,
  Inbox,
  Mail,
  RefreshCw,
  Settings2,
  Sparkles,
  Target,
  Trash2,
  Users,
  Wand2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge, Card, CardBody, CardHeader, CardTitle, Progress, StatTile } from '@/components/ui/card';
import { Select, Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/controls';
import { BarChart, Sparkline } from '@/components/ui/charts';
import { ContentManager, RESOURCES } from './content-manager';
import { MediaLibrary } from './media-library';
import { DashboardHeader, SignIn, useSession } from './shell';
import {
  ClerkSessionBridge,
  ClerkSignIn,
  clerkEnabled,
  type ClerkSession,
} from '@/components/auth/clerk-session';
import { clientApi, type GithubAnalytics } from '@/lib/data';
import type { Content } from '@/content';
import { useLocale } from '@/lib/i18n';
import { deleteWithUndo } from '@/lib/undo';
import { formatDate, relativeTime } from '@/lib/utils';
import type { MatchResultPayload } from '@/lib/match-types';

interface Overview {
  contentSource: string;
  database: boolean;
  github: { username: string; repos: number; stars: number; score: number; source: string } | null;
  counts: Record<string, number>;
  recentMessages: Record<string, any>[];
  recentReports: Record<string, any>[];
  traffic: {
    events: number;
    visitors: number;
    topPaths: { path: string; count: number }[];
    daily: { date: string; count: number }[];
  };
}

const MESSAGE_TONE: Record<string, 'success' | 'warning' | 'data' | 'neutral' | 'danger'> = {
  NEW: 'warning',
  READ: 'data',
  REPLIED: 'success',
  ARCHIVED: 'neutral',
  SPAM: 'danger',
};

const TABS = [
  'overview',
  'content',
  'messages',
  'reports',
  'media',
  'github',
  'career',
  'traffic',
  'settings',
];

function TabLoading() {
  const { t } = useLocale();
  return <p className="py-16 text-center text-[12.5px] text-[var(--text-faint)]">{t('common.loading')}</p>;
}

// Owner-only tools, loaded when their tab opens so they stay out of the public bundles.
const GithubSection = dynamic(() => import('@/components/sections/github').then((m) => m.GithubSection), {
  loading: TabLoading,
});
const CareerLab = dynamic(() => import('@/components/career/career-lab').then((m) => m.CareerLab), {
  loading: TabLoading,
});

export function Dashboard() {
  const { t } = useLocale();
  const { session: localSession, ready, signIn, signOut, token: localToken } = useSession();
  const [clerkSession, setClerkSession] = useState<ClerkSession | null>(null);
  const session = clerkEnabled ? clerkSession : localSession;
  const token = clerkEnabled ? (clerkSession?.accessToken ?? null) : localToken;
  const [tab, setTab] = useState('overview');
  const [resourceKey, setResourceKey] = useState('projects');
  const [overview, setOverview] = useState<Overview | null>(null);
  const [messages, setMessages] = useState<Record<string, any>[]>([]);
  const [reports, setReports] = useState<Record<string, any>[]>([]);
  const [messageFilter, setMessageFilter] = useState('all');
  const [busy, setBusy] = useState(false);
  const [githubData, setGithubData] = useState<GithubAnalytics | null>(null);
  const [labContent, setLabContent] = useState<Content | null>(null);

  // /github and /career-lab redirect here with ?tab=; keep the open tab in the URL.
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get('tab');
    if (requested && TABS.includes(requested)) setTab(requested);
  }, []);
  useEffect(() => {
    const url = new URL(window.location.href);
    if (tab === 'overview') url.searchParams.delete('tab');
    else url.searchParams.set('tab', tab);
    window.history.replaceState(window.history.state, '', url);
  }, [tab]);

  useEffect(() => {
    if (!session) return;
    if (tab === 'github' && !githubData) {
      clientApi<GithubAnalytics>('/github/analytics')
        .then(setGithubData)
        .catch(() => toast.error(t('github.refreshFailed')));
    }
    if (tab === 'career' && !labContent) {
      clientApi<Content>('/content')
        .then(setLabContent)
        .catch((err: Error) => toast.error(err.message));
    }
  }, [tab, session, githubData, labContent, t]);

  const loadOverview = useCallback(async () => {
    if (!token) return;
    try {
      setOverview(await clientApi<Overview>('/admin/overview', { token }));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not reach the API');
    }
  }, [token]);

  const loadMessages = useCallback(async () => {
    if (!token) return;
    try {
      const path =
        messageFilter === 'all' ? '/admin/messages/list' : `/admin/messages/list?status=${messageFilter}`;
      setMessages(await clientApi<Record<string, any>[]>(path, { token }));
    } catch {
      setMessages([]);
    }
  }, [token, messageFilter]);

  const loadReports = useCallback(async () => {
    if (!token) return;
    try {
      setReports(await clientApi<Record<string, any>[]>('/career/reports', { token }));
    } catch {
      setReports([]);
    }
  }, [token]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);
  useEffect(() => {
    if (tab === 'messages') void loadMessages();
  }, [tab, loadMessages]);
  useEffect(() => {
    if (tab === 'reports') void loadReports();
  }, [tab, loadReports]);

  async function setMessageStatus(id: string, status: string) {
    const snapshot = messages;
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
    try {
      await clientApi(`/admin/messages/${id}`, { method: 'PATCH', token, body: JSON.stringify({ status }) });
      toast.success(`Marked ${status.toLowerCase()}`);
      void loadOverview();
    } catch (err) {
      setMessages(snapshot);
      toast.error(err instanceof Error ? err.message : 'Update failed');
    }
  }

  async function syncGithub() {
    setBusy(true);
    try {
      const data = await clientApi<{ source: string; repos: unknown[] }>('/github/sync', {
        method: 'POST',
        token,
      });
      toast.success(`GitHub synced — ${data.repos.length} repositories (${data.source})`);
      void loadOverview();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Sync failed');
    } finally {
      setBusy(false);
    }
  }

  async function gapsToRoadmap() {
    const jd = window.prompt('Paste the job description to generate roadmap items from its gaps:');
    if (!jd || jd.length < 40) return;
    setBusy(true);
    try {
      const data = await clientApi<{ created: number }>('/career/roadmap/from-gaps', {
        method: 'POST',
        token,
        body: JSON.stringify({ jobDescription: jd }),
      });
      toast.success(`${data.created} roadmap items created`);
      void loadOverview();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not create roadmap items');
    } finally {
      setBusy(false);
    }
  }

  if (!clerkEnabled && !ready)
    return (
      <div className="grid min-h-[60dvh] place-items-center text-[12.5px] text-[var(--text-faint)]">
        {t('common.loading')}
      </div>
    );
  if (!session) {
    return (
      <>
        {clerkEnabled ? <ClerkSessionBridge onSession={setClerkSession} /> : null}
        {clerkEnabled ? <ClerkSignIn /> : <SignIn onSignIn={signIn} />}
      </>
    );
  }

  const resource = RESOURCES.find((r) => r.key === resourceKey) ?? RESOURCES[0]!;
  const counts = overview?.counts;

  return (
    <div className="mx-auto max-w-[1240px] px-4 pt-[104px] pb-20 sm:px-6">
      {clerkEnabled ? <ClerkSessionBridge onSession={setClerkSession} /> : null}
      <DashboardHeader session={session} onSignOut={signOut}>
        <Button size="sm" variant="outline" onClick={loadOverview}>
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </Button>
      </DashboardHeader>

      {overview && !overview.database ? (
        <div className="mt-5 flex items-start gap-2.5 rounded-[var(--radius-leaf)] border border-[var(--warning)] bg-[color-mix(in_srgb,var(--warning)_10%,transparent)] px-4 py-3">
          <Database className="mt-0.5 h-4 w-4 shrink-0 text-[var(--warning-ink)]" />
          <p className="text-[12.5px] leading-relaxed text-[var(--text-muted)]">
            {t('dashboard.seedNotice')}
          </p>
        </div>
      ) : null}

      <Tabs value={tab} onValueChange={setTab} className="mt-6">
        <TabsList className="w-full">
          <TabsTrigger value="overview">
            <Activity className="mr-1.5 inline h-3 w-3" />
            {t('dashboard.overview')}
          </TabsTrigger>
          <TabsTrigger value="content">
            <FileText className="mr-1.5 inline h-3 w-3" />
            {t('dashboard.content')}
          </TabsTrigger>
          <TabsTrigger value="messages">
            <Inbox className="mr-1.5 inline h-3 w-3" />
            {t('dashboard.messages')}
            {counts?.unread ? ` (${counts.unread})` : ''}
          </TabsTrigger>
          <TabsTrigger value="reports">
            <Target className="mr-1.5 inline h-3 w-3" />
            {t('dashboard.reports')}
          </TabsTrigger>
          <TabsTrigger value="media">
            <ImageIcon className="mr-1.5 inline h-3 w-3" />
            {t('dashboard.media')}
          </TabsTrigger>
          <TabsTrigger value="github">
            <Github className="mr-1.5 inline h-3 w-3" />
            {t('nav.github')}
          </TabsTrigger>
          <TabsTrigger value="career">
            <Sparkles className="mr-1.5 inline h-3 w-3" />
            {t('nav.lab')}
          </TabsTrigger>
          <TabsTrigger value="traffic">
            <BarChart3 className="mr-1.5 inline h-3 w-3" />
            {t('dashboard.traffic')}
          </TabsTrigger>
          <TabsTrigger value="settings">
            <Settings2 className="mr-1.5 inline h-3 w-3" />
            {t('dashboard.settings')}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-5 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatTile
              label="Projects"
              value={counts?.projects ?? '—'}
              hint="Published case studies"
              tone="signal"
            />
            <StatTile label="Blog posts" value={counts?.posts ?? '—'} hint="Long-form writing" tone="pulse" />
            <StatTile
              label="Unread messages"
              value={counts?.unread ?? '—'}
              hint={`${counts?.messages ?? 0} total`}
              tone="forge"
            />
            <StatTile
              label="Match reports"
              value={counts?.reports ?? '—'}
              hint="Career Lab analyses"
              tone="data"
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-[var(--accent)]" />
                  Traffic, last 30 days
                </CardTitle>
                <span className="text-[12.5px] text-[var(--text-dim)]">
                  {overview?.traffic.events ?? 0} events, {overview?.traffic.visitors ?? 0} visitors
                </span>
              </CardHeader>
              <CardBody>
                {overview?.traffic.daily.length ? (
                  <>
                    <Sparkline
                      values={overview.traffic.daily.map((d) => d.count)}
                      label="Events per day, last 30 days"
                      height={64}
                    />
                    <div className="mt-4">
                      <BarChart
                        data={overview.traffic.topPaths.slice(0, 8).map((p) => ({
                          name: p.path === '/' ? 'home' : p.path.replace(/^\//, '').slice(0, 12),
                          value: p.count,
                          hint: p.path,
                        }))}
                        max={Math.max(...overview.traffic.topPaths.map((p) => p.count), 1)}
                        height={150}
                      />
                    </div>
                  </>
                ) : (
                  <p className="py-8 text-center text-[13px] text-[var(--text-dim)]">
                    No events yet. Browse the site to record some.
                  </p>
                )}
              </CardBody>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Github className="h-4 w-4 text-[var(--accent)]" />
                  GitHub signal
                </CardTitle>
              </CardHeader>
              <CardBody className="space-y-3">
                {overview?.github ? (
                  <>
                    <div className="flex items-baseline justify-between">
                      <span className="font-mono text-[12.5px] text-[var(--text-dim)]">
                        @{overview.github.username}
                      </span>
                      <Badge tone={overview.github.source === 'live' ? 'success' : 'warning'}>
                        {overview.github.source}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-[8px] border border-[var(--line)] bg-[var(--surface-2)] px-3 py-2">
                        <div className="mono-label">Repos</div>
                        <div className="font-mono text-lg">{overview.github.repos}</div>
                      </div>
                      <div className="rounded-[8px] border border-[var(--line)] bg-[var(--surface-2)] px-3 py-2">
                        <div className="mono-label">Stars</div>
                        <div className="font-mono text-lg">{overview.github.stars}</div>
                      </div>
                    </div>
                    <div>
                      <div className="flex items-baseline justify-between">
                        <span className="mono-label">Profile signal</span>
                        <span className="font-mono text-[12.5px] text-[var(--accent)]">
                          {overview.github.score}
                        </span>
                      </div>
                      <Progress value={overview.github.score} label="Profile signal" className="mt-1.5" />
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full"
                      onClick={syncGithub}
                      disabled={busy}
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${busy ? 'animate-spin' : ''}`} />
                      Sync now
                    </Button>
                  </>
                ) : (
                  <p className="text-[13px] text-[var(--text-dim)]">GitHub data unavailable.</p>
                )}
              </CardBody>
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-[var(--warning-ink)]" />
                  Recent messages
                </CardTitle>
                <Button size="sm" variant="ghost" onClick={() => setTab('messages')}>
                  View all
                </Button>
              </CardHeader>
              <CardBody className="space-y-2.5">
                {overview?.recentMessages.length ? (
                  overview.recentMessages.map((message) => (
                    <div
                      key={message.id}
                      className="rounded-[var(--radius-leaf)] border border-[var(--line)] bg-[var(--surface-2)] px-3.5 py-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-[13px] font-medium">{message.name}</span>
                        <Badge tone={MESSAGE_TONE[message.status] ?? 'neutral'}>{message.status}</Badge>
                      </div>
                      <p className="mt-1 truncate text-[12.5px] text-[var(--text-dim)]">{message.subject}</p>
                      <p className="mt-1 font-mono text-[12.5px] text-[var(--text-faint)]">
                        {relativeTime(message.createdAt)}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-[13px] text-[var(--text-dim)]">No messages yet.</p>
                )}
              </CardBody>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-4 w-4 text-[var(--bark-ink)]" />
                  Recent match reports
                </CardTitle>
                <Button size="sm" variant="ghost" onClick={() => setTab('reports')}>
                  View all
                </Button>
              </CardHeader>
              <CardBody className="space-y-2.5">
                {overview?.recentReports.length ? (
                  overview.recentReports.map((report) => (
                    <div
                      key={report.id}
                      className="flex items-center gap-3 rounded-[var(--radius-leaf)] border border-[var(--line)] bg-[var(--surface-2)] px-3.5 py-2.5"
                    >
                      <span className="font-mono text-xl text-[var(--accent)] tabular-nums">
                        {report.score}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-medium">{report.label}</span>
                        <span className="mt-0.5 block font-mono text-[12.5px] text-[var(--text-faint)]">
                          {report.verdict} · {relativeTime(report.createdAt)}
                        </span>
                      </span>
                      <Progress value={report.score} label={`${report.label}: score`} className="w-16" />
                    </div>
                  ))
                ) : (
                  <p className="text-[13px] text-[var(--text-dim)]">
                    Run an analysis in the Career Lab and save it.
                  </p>
                )}
              </CardBody>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="content" className="mt-5">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <Select
              label="Resource"
              value={resourceKey}
              onChange={setResourceKey}
              options={RESOURCES.map((r) => ({
                value: r.key,
                label: `${r.label} (${counts?.[r.key === 'posts' ? 'posts' : r.key] ?? '—'})`,
              }))}
            />
            <span className="font-mono text-[12.5px] text-[var(--text-faint)]">
              Prisma model: {resource.key}
            </span>
          </div>
          <ContentManager key={resource.key} resource={resource} token={session.accessToken} />
        </TabsContent>

        <TabsContent value="messages" className="mt-5">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <Select
              label="Filter"
              value={messageFilter}
              onChange={setMessageFilter}
              options={['all', 'NEW', 'READ', 'REPLIED', 'ARCHIVED', 'SPAM'].map((s) => ({
                value: s,
                label: s === 'all' ? 'All messages' : s,
              }))}
            />
            <span className="text-[12.5px] text-[var(--text-dim)]">{messages.length} shown</span>
          </div>
          <div className="space-y-3">
            {messages.length === 0 ? (
              <Card>
                <CardBody>
                  <p className="py-6 text-center text-[13px] text-[var(--text-dim)]">
                    No messages in this view.
                  </p>
                </CardBody>
              </Card>
            ) : (
              messages.map((message) => (
                <Card key={message.id}>
                  <CardBody>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-[15px]">{message.name}</span>
                          <Badge tone={MESSAGE_TONE[message.status] ?? 'neutral'}>{message.status}</Badge>
                          <span className="chip">{message.intent}</span>
                        </div>
                        <p className="mt-1 font-mono text-[12.5px] text-[var(--text-dim)]">
                          {message.email}
                          {message.company ? ` · ${message.company}` : ''} · {formatDate(message.createdAt)}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {['READ', 'REPLIED', 'ARCHIVED', 'SPAM']
                          .filter((s) => s !== message.status)
                          .map((status) => (
                            <Button
                              key={status}
                              size="sm"
                              variant="outline"
                              onClick={() => setMessageStatus(message.id, status)}
                            >
                              {status.toLowerCase()}
                            </Button>
                          ))}
                      </div>
                    </div>
                    <h3 className="mt-3 text-[14px] font-semibold text-[var(--text)]">{message.subject}</h3>
                    <p className="mt-1.5 text-[13.5px] leading-relaxed whitespace-pre-wrap text-[var(--text-dim)]">
                      {message.message}
                    </p>
                    {message.budget || message.timeline ? (
                      <div className="mt-3 flex gap-2">
                        {message.budget ? <span className="chip">Budget: {message.budget}</span> : null}
                        {message.timeline ? <span className="chip">Timeline: {message.timeline}</span> : null}
                      </div>
                    ) : null}
                    <a
                      href={`mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`}
                      className="mt-3 inline-flex items-center gap-1.5 text-[12.5px] text-[var(--accent)] hover:opacity-80"
                    >
                      <Mail className="h-3 w-3" />
                      Reply by email
                    </a>
                  </CardBody>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="reports" className="mt-5">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <Button size="sm" variant="outline" onClick={gapsToRoadmap} disabled={busy}>
              <Wand2 className="h-3.5 w-3.5" />
              Add gaps to roadmap
            </Button>
            <span className="font-mono text-[12.5px] text-[var(--text-faint)]">
              {reports.length} saved reports
            </span>
          </div>
          <div className="grid gap-3 lg:grid-cols-2">
            {reports.length === 0 ? (
              <Card>
                <CardBody>
                  <p className="py-6 text-center text-[13px] text-[var(--text-dim)]">
                    No saved reports. Analyze a job description in the Career Lab and press save.
                  </p>
                </CardBody>
              </Card>
            ) : (
              reports.map((report) => (
                <Card key={report.id}>
                  <CardBody>
                    <div className="flex items-start gap-4">
                      <span className="font-display text-3xl text-[var(--accent)] tabular-nums">
                        {report.score}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-[14.5px]">{report.label}</span>
                          <Badge
                            tone={
                              report.verdict === 'STRONG'
                                ? 'success'
                                : report.verdict === 'GOOD'
                                  ? 'signal'
                                  : report.verdict === 'PARTIAL'
                                    ? 'warning'
                                    : 'danger'
                            }
                          >
                            {report.verdict}
                          </Badge>
                        </div>
                        <p className="mt-1 font-mono text-[12.5px] text-[var(--text-faint)]">
                          {report.engine} · {formatDate(report.createdAt)}
                        </p>
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {((report.matched as MatchResultPayload['matched']) ?? []).slice(0, 6).map((m) => (
                            <Badge key={m.term} tone="success">
                              {m.term}
                            </Badge>
                          ))}
                          {((report.gaps as MatchResultPayload['gaps']) ?? []).slice(0, 4).map((g) => (
                            <Badge key={g.term} tone="warning">
                              {g.term}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <Button
                        size="iconSm"
                        variant="ghost"
                        className="hover:text-[var(--danger)]"
                        aria-label="Delete report"
                        onClick={() => {
                          const snapshot = reports;
                          setReports((prev) => prev.filter((r) => r.id !== report.id));
                          deleteWithUndo({
                            message: 'Report deleted',
                            undoLabel: t('dashboard.undo'),
                            restore: () => setReports(snapshot),
                            commit: () =>
                              clientApi(`/career/reports/${report.id}`, { method: 'DELETE', token }),
                          });
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </CardBody>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="traffic" className="mt-5">
          <div className="grid gap-3 sm:grid-cols-3">
            <StatTile
              label="Events"
              value={overview?.traffic.events ?? 0}
              hint="First-party, cookieless"
              tone="signal"
            />
            <StatTile
              label="Unique visitors"
              value={overview?.traffic.visitors ?? 0}
              hint="Anonymous local IDs"
              tone="data"
            />
            <StatTile
              label="Subscribers"
              value={counts?.subscribers ?? 0}
              hint="Newsletter opt-ins"
              tone="pulse"
            />
          </div>
          <Card className="mt-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-4 w-4 text-[var(--accent)]" />
                Top paths
              </CardTitle>
            </CardHeader>
            <CardBody>
              {overview?.traffic.topPaths.length ? (
                <ul className="space-y-2.5">
                  {overview.traffic.topPaths.map((path) => (
                    <li key={path.path}>
                      <div className="flex items-baseline justify-between">
                        <span className="font-mono text-[12.5px] text-[var(--text-muted)]">{path.path}</span>
                        <span className="font-mono text-[12.5px] text-[var(--text-dim)] tabular-nums">
                          {path.count}
                        </span>
                      </div>
                      <Progress
                        label={`${path.path}: share of the top path`}
                        value={
                          (path.count / Math.max(...overview.traffic.topPaths.map((p) => p.count))) * 100
                        }
                        className="mt-1"
                      />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[13px] text-[var(--text-dim)]">No traffic recorded yet.</p>
              )}
            </CardBody>
          </Card>
        </TabsContent>

        <TabsContent value="media" className="mt-5">
          {tab === 'media' ? <MediaLibrary token={token} /> : null}
        </TabsContent>

        <TabsContent value="github" className="mt-5">
          {githubData ? <GithubSection analytics={githubData} token={token} /> : <TabLoading />}
        </TabsContent>

        <TabsContent value="career" className="mt-5">
          {labContent ? <CareerLab content={labContent} token={token} /> : <TabLoading />}
        </TabsContent>

        <TabsContent value="settings" className="mt-5">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-[var(--accent)]" />
                  Account
                </CardTitle>
              </CardHeader>
              <CardBody className="space-y-2.5 text-[13px]">
                <div className="flex justify-between gap-3">
                  <span className="text-[var(--text-dim)]">Name</span>
                  <span>{session.user.name}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[var(--text-dim)]">Email</span>
                  <span className="font-mono text-[12.5px]">{session.user.email}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[var(--text-dim)]">Role</span>
                  <Badge tone="signal">{session.user.role}</Badge>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[var(--text-dim)]">Content source</span>
                  <Badge tone={overview?.database ? 'success' : 'warning'}>
                    {overview?.contentSource ?? 'seed'}
                  </Badge>
                </div>
                <p className="pt-2 text-[12.5px] leading-relaxed text-[var(--text-faint)]">
                  Credentials and secrets live in <code className="font-mono text-[var(--accent)]">.env</code>
                  . Rotate JWT secrets and ADMIN_PASSWORD before any public deployment.
                </p>
              </CardBody>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings2 className="h-4 w-4 text-[var(--warning-ink)]" />
                  Operations
                </CardTitle>
              </CardHeader>
              <CardBody className="space-y-2.5">
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={syncGithub}
                  disabled={busy}
                >
                  <Github className="h-4 w-4" />
                  Sync GitHub snapshot now
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={gapsToRoadmap}
                  disabled={busy}
                >
                  <Wand2 className="h-4 w-4" />
                  Generate roadmap from a job description
                </Button>
                <Button asChild variant="outline" className="w-full justify-start">
                  <a href="/api/resume/pdf?variant=cv" download>
                    <FileText className="h-4 w-4" />
                    Export full CV (PDF)
                  </a>
                </Button>
                <Button variant="ghost" className="w-full justify-start" onClick={() => setTab('career')}>
                  <Target className="h-4 w-4" />
                  Open Career Lab
                </Button>
              </CardBody>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
