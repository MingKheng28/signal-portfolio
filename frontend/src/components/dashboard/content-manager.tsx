'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import {
  ArrowDownUp,
  BookmarkPlus,
  CheckSquare,
  GripVertical,
  Pencil,
  Plus,
  Search,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge, Card, CardBody } from '@/components/ui/card';
import { Dialog, Select } from '@/components/ui/controls';
import { Field, Input, Textarea } from '@/components/ui/input';
import { clientApi } from '@/lib/data';
import { useLocale } from '@/lib/i18n';
import { useDebounced, useSavedViews } from './shell';
import { deleteWithUndo } from '@/lib/undo';
import { cn, slugify } from '@/lib/utils';

type Row = Record<string, any>;

export interface ResourceConfig {
  key: string;
  label: string;
  titleField: string;
  subtitleField?: string;
  columns: {
    key: string;
    label: string;
    kind?: 'text' | 'number' | 'date' | 'badge' | 'list' | 'progress';
  }[];
  fields: {
    key: string;
    label: string;
    kind: 'text' | 'textarea' | 'number' | 'date' | 'select' | 'list' | 'boolean';
    options?: string[];
    required?: boolean;
  }[];
}

export const RESOURCES: ResourceConfig[] = [
  {
    key: 'projects',
    label: 'Projects',
    titleField: 'title',
    subtitleField: 'tagline',
    columns: [
      { key: 'title', label: 'Title' },
      { key: 'status', label: 'Status', kind: 'badge' },
      { key: 'language', label: 'Language' },
      { key: 'featured', label: 'Featured', kind: 'badge' },
      { key: 'order', label: 'Order', kind: 'number' },
    ],
    fields: [
      { key: 'title', label: 'Title', kind: 'text', required: true },
      { key: 'slug', label: 'Slug', kind: 'text', required: true },
      { key: 'tagline', label: 'Tagline', kind: 'textarea', required: true },
      { key: 'description', label: 'Description', kind: 'textarea' },
      { key: 'problem', label: 'Problem', kind: 'textarea' },
      { key: 'solution', label: 'Approach', kind: 'textarea' },
      { key: 'impact', label: 'Outcome', kind: 'textarea' },
      { key: 'role', label: 'Your role', kind: 'text' },
      {
        key: 'status',
        label: 'Status',
        kind: 'select',
        options: ['SHIPPED', 'IN_PROGRESS', 'ARCHIVED', 'CONCEPT'],
      },
      { key: 'repoUrl', label: 'Repository URL', kind: 'text' },
      { key: 'liveUrl', label: 'Live URL', kind: 'text' },
      { key: 'stack', label: 'Stack', kind: 'list' },
      { key: 'tags', label: 'Tags', kind: 'list' },
      { key: 'highlights', label: 'Highlights', kind: 'list' },
      { key: 'language', label: 'Primary language', kind: 'text' },
      { key: 'featured', label: 'Featured', kind: 'boolean' },
      { key: 'order', label: 'Order', kind: 'number' },
    ],
  },
  {
    key: 'experience',
    label: 'Experience',
    titleField: 'role',
    subtitleField: 'company',
    columns: [
      { key: 'role', label: 'Role' },
      { key: 'company', label: 'Company' },
      { key: 'employment', label: 'Type', kind: 'badge' },
      { key: 'startDate', label: 'Start', kind: 'date' },
      { key: 'current', label: 'Current', kind: 'badge' },
    ],
    fields: [
      { key: 'role', label: 'Role', kind: 'text', required: true },
      { key: 'company', label: 'Company', kind: 'text', required: true },
      { key: 'companyUrl', label: 'Company URL', kind: 'text' },
      { key: 'summary', label: 'Summary', kind: 'textarea' },
      { key: 'location', label: 'Location', kind: 'text' },
      {
        key: 'employment',
        label: 'Employment',
        kind: 'select',
        options: ['FULL_TIME', 'PART_TIME', 'CONTRACT', 'FREELANCE', 'INTERNSHIP', 'EDUCATION'],
      },
      { key: 'startDate', label: 'Start date', kind: 'date', required: true },
      { key: 'endDate', label: 'End date', kind: 'date' },
      { key: 'current', label: 'Current role', kind: 'boolean' },
      { key: 'remote', label: 'Remote', kind: 'boolean' },
      { key: 'highlights', label: 'Highlights', kind: 'list' },
      { key: 'stack', label: 'Stack', kind: 'list' },
      { key: 'order', label: 'Order', kind: 'number' },
    ],
  },
  {
    key: 'skills',
    label: 'Skills',
    titleField: 'name',
    subtitleField: 'blurb',
    columns: [
      { key: 'name', label: 'Skill' },
      { key: 'category', label: 'Category', kind: 'badge' },
      { key: 'level', label: 'Level', kind: 'badge' },
      { key: 'proficiency', label: 'Proficiency', kind: 'progress' },
      { key: 'years', label: 'Years', kind: 'number' },
    ],
    fields: [
      { key: 'name', label: 'Name', kind: 'text', required: true },
      { key: 'slug', label: 'Slug', kind: 'text', required: true },
      {
        key: 'category',
        label: 'Category',
        kind: 'select',
        options: [
          'LANGUAGE',
          'BACKEND',
          'FRONTEND',
          'DATABASE',
          'DEVOPS',
          'TESTING',
          'SECURITY',
          'ARCHITECTURE',
          'TOOLING',
          'SOFT',
        ],
        required: true,
      },
      {
        key: 'level',
        label: 'Level',
        kind: 'select',
        options: ['LEARNING', 'WORKING', 'ADVANCED', 'EXPERT'],
      },
      { key: 'proficiency', label: 'Proficiency %', kind: 'number' },
      { key: 'years', label: 'Years', kind: 'number' },
      { key: 'blurb', label: 'Blurb', kind: 'textarea' },
      { key: 'color', label: 'Accent colour', kind: 'text' },
      { key: 'evidence', label: 'Evidence repos', kind: 'list' },
      { key: 'featured', label: 'Featured', kind: 'boolean' },
      { key: 'order', label: 'Order', kind: 'number' },
    ],
  },
  {
    key: 'posts',
    label: 'Blog posts',
    titleField: 'title',
    subtitleField: 'excerpt',
    columns: [
      { key: 'title', label: 'Title' },
      { key: 'category', label: 'Category', kind: 'badge' },
      { key: 'status', label: 'Status', kind: 'badge' },
      { key: 'readingMinutes', label: 'Minutes', kind: 'number' },
      { key: 'views', label: 'Views', kind: 'number' },
    ],
    fields: [
      { key: 'title', label: 'Title', kind: 'text', required: true },
      { key: 'slug', label: 'Slug', kind: 'text', required: true },
      { key: 'excerpt', label: 'Excerpt', kind: 'textarea' },
      { key: 'content', label: 'Markdown body', kind: 'textarea' },
      { key: 'category', label: 'Category', kind: 'text' },
      { key: 'tags', label: 'Tags', kind: 'list' },
      {
        key: 'status',
        label: 'Status',
        kind: 'select',
        options: ['DRAFT', 'REVIEW', 'PUBLISHED', 'ARCHIVED'],
      },
      { key: 'publishedAt', label: 'Published at', kind: 'date' },
    ],
  },
  {
    key: 'roadmap',
    label: 'Roadmap',
    titleField: 'title',
    subtitleField: 'description',
    columns: [
      { key: 'title', label: 'Item' },
      { key: 'quarter', label: 'Quarter', kind: 'badge' },
      { key: 'status', label: 'Status', kind: 'badge' },
      { key: 'progress', label: 'Progress', kind: 'progress' },
      { key: 'category', label: 'Category' },
    ],
    fields: [
      { key: 'title', label: 'Title', kind: 'text', required: true },
      { key: 'description', label: 'Description', kind: 'textarea' },
      { key: 'quarter', label: 'Quarter', kind: 'text' },
      {
        key: 'status',
        label: 'Status',
        kind: 'select',
        options: ['PLANNED', 'IN_PROGRESS', 'DONE', 'PAUSED'],
      },
      { key: 'progress', label: 'Progress %', kind: 'number' },
      { key: 'category', label: 'Category', kind: 'text' },
      { key: 'skills', label: 'Skills', kind: 'list' },
      { key: 'outcomes', label: 'Definition of done', kind: 'list' },
      { key: 'targetDate', label: 'Target date', kind: 'date' },
      { key: 'order', label: 'Order', kind: 'number' },
    ],
  },
  {
    key: 'goals',
    label: 'Career goals',
    titleField: 'title',
    subtitleField: 'description',
    columns: [
      { key: 'title', label: 'Goal' },
      { key: 'horizon', label: 'Horizon', kind: 'badge' },
      { key: 'status', label: 'Status', kind: 'badge' },
      { key: 'progress', label: 'Progress', kind: 'progress' },
      { key: 'targetDate', label: 'Target', kind: 'date' },
    ],
    fields: [
      { key: 'title', label: 'Title', kind: 'text', required: true },
      { key: 'description', label: 'Description', kind: 'textarea' },
      { key: 'horizon', label: 'Horizon', kind: 'select', options: ['SHORT_TERM', 'MID_TERM', 'LONG_TERM'] },
      {
        key: 'status',
        label: 'Status',
        kind: 'select',
        options: ['PLANNED', 'IN_PROGRESS', 'DONE', 'PAUSED'],
      },
      { key: 'progress', label: 'Progress %', kind: 'number' },
      { key: 'why', label: 'Why it matters', kind: 'textarea' },
      { key: 'targetDate', label: 'Target date', kind: 'date' },
      { key: 'order', label: 'Order', kind: 'number' },
    ],
  },
  {
    key: 'certifications',
    label: 'Certifications',
    titleField: 'name',
    subtitleField: 'issuer',
    columns: [
      { key: 'name', label: 'Certification' },
      { key: 'issuer', label: 'Issuer' },
      { key: 'issuedAt', label: 'Issued', kind: 'date' },
      { key: 'credentialId', label: 'Credential ID' },
    ],
    fields: [
      { key: 'name', label: 'Name', kind: 'text', required: true },
      { key: 'issuer', label: 'Issuer', kind: 'text', required: true },
      { key: 'issuedAt', label: 'Issued at', kind: 'date', required: true },
      { key: 'expiresAt', label: 'Expires at', kind: 'date' },
      { key: 'credentialId', label: 'Credential ID', kind: 'text' },
      { key: 'credentialUrl', label: 'Credential URL', kind: 'text' },
      { key: 'skills', label: 'Skills', kind: 'list' },
      { key: 'order', label: 'Order', kind: 'number' },
    ],
  },
  {
    key: 'contributions',
    label: 'Open source',
    titleField: 'title',
    subtitleField: 'repo',
    columns: [
      { key: 'title', label: 'Contribution' },
      { key: 'repo', label: 'Repository' },
      { key: 'kind', label: 'Kind', kind: 'badge' },
      { key: 'state', label: 'State', kind: 'badge' },
      { key: 'mergedAt', label: 'Merged', kind: 'date' },
    ],
    fields: [
      { key: 'title', label: 'Title', kind: 'text', required: true },
      { key: 'repo', label: 'Repository', kind: 'text', required: true },
      { key: 'repoUrl', label: 'Repository URL', kind: 'text', required: true },
      { key: 'description', label: 'Description', kind: 'textarea' },
      {
        key: 'kind',
        label: 'Kind',
        kind: 'select',
        options: ['PULL_REQUEST', 'ISSUE', 'REVIEW', 'DOCUMENTATION', 'MAINTAINER', 'TRANSLATION'],
      },
      { key: 'state', label: 'State', kind: 'text' },
      { key: 'url', label: 'Contribution URL', kind: 'text' },
      { key: 'language', label: 'Language', kind: 'text' },
      { key: 'mergedAt', label: 'Merged at', kind: 'date' },
    ],
  },
  {
    key: 'testimonials',
    label: 'Testimonials',
    titleField: 'author',
    subtitleField: 'quote',
    columns: [
      { key: 'author', label: 'Author' },
      { key: 'role', label: 'Role' },
      { key: 'company', label: 'Company' },
      { key: 'featured', label: 'Featured', kind: 'badge' },
    ],
    fields: [
      { key: 'author', label: 'Author', kind: 'text', required: true },
      { key: 'role', label: 'Role', kind: 'text' },
      { key: 'company', label: 'Company', kind: 'text' },
      { key: 'quote', label: 'Quote', kind: 'textarea', required: true },
      { key: 'relation', label: 'Relation', kind: 'text' },
      { key: 'featured', label: 'Featured', kind: 'boolean' },
      { key: 'order', label: 'Order', kind: 'number' },
    ],
  },
];

function emptyDraft(config: ResourceConfig): Row {
  const draft: Row = {};
  for (const field of config.fields) {
    draft[field.key] =
      field.kind === 'list'
        ? []
        : field.kind === 'boolean'
          ? false
          : field.kind === 'number'
            ? 0
            : // The API rejects an empty choice, so a new record starts on the first one.
              (field.kind === 'select' && field.options?.[0]) || '';
  }
  return draft;
}

function Cell({ row, column }: { row: Row; column: ResourceConfig['columns'][number] }) {
  const value = row[column.key];
  if (column.kind === 'badge') {
    if (typeof value === 'boolean')
      return <Badge tone={value ? 'success' : 'neutral'}>{value ? 'yes' : 'no'}</Badge>;
    return <Badge tone="signal">{String(value ?? '—')}</Badge>;
  }
  if (column.kind === 'progress') {
    return (
      <span className="flex items-center gap-2">
        <span className="h-1.5 w-16 overflow-hidden rounded-full bg-[var(--surface-2)]">
          <span
            className="block h-full rounded-full bg-[var(--accent)]"
            style={{ width: `${Number(value) || 0}%` }}
          />
        </span>
        <span className="font-mono text-[12.5px] text-[var(--text-dim)] tabular-nums">
          {Number(value) || 0}%
        </span>
      </span>
    );
  }
  if (column.kind === 'date')
    return (
      <span className="font-mono text-[12.5px] text-[var(--text-dim)]">
        {value ? String(value).slice(0, 10) : '—'}
      </span>
    );
  if (column.kind === 'number')
    return <span className="font-mono text-[12.5px] text-[var(--text-dim)] tabular-nums">{value ?? 0}</span>;
  return (
    <span className="block max-w-[280px] truncate text-[13px] text-[var(--text-muted)]">
      {String(value ?? '—')}
    </span>
  );
}

export function ContentManager({ resource, token }: { resource: ResourceConfig; token: string }) {
  const { t } = useLocale();
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('order');
  const [selected, setSelected] = useState<string[]>([]);
  const [drawer, setDrawer] = useState<Row | null>(null);
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState<Row>({});
  const [dragId, setDragId] = useState<string | null>(null);
  const debouncedQuery = useDebounced(query);
  const saved = useSavedViews(resource.key);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await clientApi<Row[]>(`/admin/${resource.key}`, { token });
      setRows(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load');
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [resource.key, token]);

  useEffect(() => {
    void load();
  }, [load]);

  const visible = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    let list = q ? rows.filter((row) => JSON.stringify(row).toLowerCase().includes(q)) : rows;
    list = [...list].sort((a, b) => {
      if (sort === 'title')
        return String(a[resource.titleField] ?? '').localeCompare(String(b[resource.titleField] ?? ''));
      if (sort === 'recent')
        return new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime();
      return (Number(a.order) || 0) - (Number(b.order) || 0);
    });
    return list;
  }, [rows, debouncedQuery, sort, resource.titleField]);

  function openEdit(row: Row) {
    setDraft({ ...row });
    setDrawer(row);
  }

  function openCreate() {
    setDraft(emptyDraft(resource));
    setCreating(true);
  }

  async function persist() {
    const payload: Row = { ...draft };
    if (!payload.slug && payload.title) payload.slug = slugify(String(payload.title));
    if (!payload.slug && payload.name) payload.slug = slugify(String(payload.name));
    for (const field of resource.fields) {
      if (field.kind === 'date')
        payload[field.key] = payload[field.key] ? new Date(payload[field.key]).toISOString() : null;
      if (field.kind === 'number') payload[field.key] = Number(payload[field.key]) || 0;
    }
    try {
      if (creating) {
        const createdRow = await clientApi<Row>(`/admin/${resource.key}`, {
          method: 'POST',
          token,
          body: JSON.stringify(payload),
        });
        setRows((prev) => [createdRow, ...prev]);
        setCreating(false);
        toast.success(`${resource.label}: created`);
      } else if (drawer) {
        const id = drawer.id;
        // Only what changed: the API refuses the nulls an untouched record carries.
        const changes = Object.fromEntries(
          Object.entries(payload).filter(
            ([key, value]) => JSON.stringify(value) !== JSON.stringify(drawer[key]),
          ),
        );
        const optimistic = { ...drawer, ...changes };
        setRows((prev) => prev.map((row) => (row.id === id ? optimistic : row)));
        setDrawer(null);
        try {
          const updated = await clientApi<Row>(`/admin/${resource.key}/${id}`, {
            method: 'PATCH',
            token,
            body: JSON.stringify(changes),
          });
          setRows((prev) => prev.map((row) => (row.id === id ? updated : row)));
          toast.success(t('dashboard.saved'));
        } catch (err) {
          setRows((prev) => prev.map((row) => (row.id === id ? drawer : row)));
          toast.error(err instanceof Error ? err.message : 'Save failed — reverted');
        }
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Save failed');
    }
  }

  function remove(ids: string[]) {
    const removed = rows.filter((row) => ids.includes(row.id));
    setRows((prev) => prev.filter((row) => !ids.includes(row.id)));
    setSelected([]);
    setDrawer(null);
    deleteWithUndo({
      message: t('dashboard.deleted'),
      description: `${ids.length} record(s) removed`,
      undoLabel: t('dashboard.undo'),
      restore: () => setRows((prev) => [...prev, ...removed]),
      commit: () =>
        Promise.all(ids.map((id) => clientApi(`/admin/${resource.key}/${id}`, { method: 'DELETE', token }))),
    });
  }

  async function reorder(fromId: string, toId: string) {
    if (fromId === toId) return;
    const order = visible.map((row) => row.id);
    const from = order.indexOf(fromId);
    const to = order.indexOf(toId);
    if (from < 0 || to < 0) return;
    order.splice(to, 0, ...order.splice(from, 1));
    const snapshot = rows;
    setRows((prev) => prev.map((row) => ({ ...row, order: order.indexOf(row.id) + 1 })));
    try {
      await clientApi(`/admin/${resource.key}/reorder`, {
        method: 'POST',
        token,
        body: JSON.stringify({ ids: order }),
      });
      toast.success('Order saved');
    } catch {
      setRows(snapshot);
      toast.error('Reorder failed — restored');
    }
  }

  const allSelected = visible.length > 0 && selected.length === visible.length;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-faint)]" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('dashboard.search')}
            className="h-9 py-0 pl-9"
          />
        </div>
        <Select
          label={t('work.sort')}
          value={sort}
          onChange={setSort}
          options={[
            { value: 'order', label: 'Manual order' },
            { value: 'title', label: 'Title A–Z' },
            { value: 'recent', label: 'Newest first' },
          ]}
        />
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            const name = window.prompt('Save this view as:', `${resource.label} — ${query || 'all'}`);
            if (name) {
              saved.save({ name, query, sort });
              toast.success('View saved');
            }
          }}
        >
          <BookmarkPlus className="h-3.5 w-3.5" />
          Save view
        </Button>
        <Button size="sm" onClick={openCreate}>
          <Plus className="h-3.5 w-3.5" />
          {t('dashboard.new')}
        </Button>
      </div>

      {saved.views.length > 0 ? (
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <span className="mono-label">Saved views</span>
          {saved.views.map((view) => (
            <span key={view.name} className="chip">
              <button
                type="button"
                onClick={() => {
                  setQuery(view.query);
                  setSort(view.sort);
                }}
                className="hover:text-[var(--accent)]"
              >
                {view.name}
              </button>
              <button
                type="button"
                onClick={() => saved.remove(view.name)}
                aria-label={`Remove ${view.name}`}
                className="text-[var(--text-faint)] hover:text-[var(--danger)]"
              >
                <X className="h-2.5 w-2.5" />
              </button>
            </span>
          ))}
        </div>
      ) : null}

      {selected.length > 0 ? (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 flex flex-wrap items-center gap-3 rounded-[var(--radius-leaf)] border border-[var(--line-strong)] bg-[var(--surface-2)] px-3.5 py-2.5"
        >
          <span className="text-[13px] text-[var(--text-muted)]">{selected.length} selected</span>
          <Button size="sm" variant="danger" onClick={() => remove(selected)}>
            <Trash2 className="h-3.5 w-3.5" />
            Delete selected
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setSelected([])}>
            Clear
          </Button>
        </motion.div>
      ) : null}

      <Card className="mt-3 overflow-hidden">
        {error ? (
          <CardBody>
            <p className="text-[13px] leading-relaxed text-[var(--warning-ink)]">{error}</p>
            <p className="mt-2 text-[12.5px] text-[var(--text-dim)]">{t('dashboard.seedNotice')}</p>
            <Button size="sm" variant="outline" className="mt-3" onClick={load}>
              Retry
            </Button>
          </CardBody>
        ) : (
          <div className="max-h-[62vh] overflow-auto">
            <table className="w-full border-collapse text-left">
              <thead className="sticky top-0 z-10 bg-[var(--surface-2)]">
                <tr className="text-[12.5px] text-[var(--text-faint)]">
                  <th className="w-9 px-3 py-2.5">
                    <button
                      type="button"
                      onClick={() => setSelected(allSelected ? [] : visible.map((r) => r.id))}
                      aria-label="Select all"
                    >
                      {allSelected ? (
                        <CheckSquare className="h-3.5 w-3.5 text-[var(--accent)]" />
                      ) : (
                        <Square className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </th>
                  <th className="w-7 px-1 py-2.5">
                    <ArrowDownUp className="h-3 w-3" />
                  </th>
                  {resource.columns.map((column) => (
                    <th key={column.key} className="px-3 py-2.5 font-normal">
                      {column.label}
                    </th>
                  ))}
                  <th className="w-24 px-3 py-2.5 text-right font-normal">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan={resource.columns.length + 3}
                      className="px-4 py-10 text-center text-[13px] text-[var(--text-dim)]"
                    >
                      {t('common.loading')}
                    </td>
                  </tr>
                ) : visible.length === 0 ? (
                  <tr>
                    <td
                      colSpan={resource.columns.length + 3}
                      className="px-4 py-10 text-center text-[13px] text-[var(--text-dim)]"
                    >
                      {t('dashboard.empty')}
                    </td>
                  </tr>
                ) : (
                  visible.map((row) => (
                    <tr
                      key={row.id}
                      draggable
                      onDragStart={() => setDragId(row.id)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => {
                        if (dragId) void reorder(dragId, row.id);
                        setDragId(null);
                      }}
                      className={cn(
                        'border-t border-[var(--line)] transition-colors hover:bg-[var(--surface-2)]',
                        selected.includes(row.id) && 'bg-[color-mix(in_srgb,var(--accent)_8%,transparent)]',
                        dragId === row.id && 'opacity-40',
                      )}
                    >
                      <td className="px-3 py-2.5">
                        <button
                          type="button"
                          onClick={() =>
                            setSelected((prev) =>
                              prev.includes(row.id) ? prev.filter((id) => id !== row.id) : [...prev, row.id],
                            )
                          }
                          aria-label={`Select ${row[resource.titleField]}`}
                        >
                          {selected.includes(row.id) ? (
                            <CheckSquare className="h-3.5 w-3.5 text-[var(--accent)]" />
                          ) : (
                            <Square className="h-3.5 w-3.5 text-[var(--text-faint)]" />
                          )}
                        </button>
                      </td>
                      <td className="cursor-grab px-1 py-2.5 text-[var(--text-faint)] active:cursor-grabbing">
                        <GripVertical className="h-3.5 w-3.5" />
                      </td>
                      {resource.columns.map((column, i) => (
                        <td key={column.key} className="px-3 py-2.5">
                          {i === 0 ? (
                            <button
                              type="button"
                              onClick={() => openEdit(row)}
                              className="text-left font-display text-[13.5px] text-[var(--text)] transition-colors hover:text-[var(--accent)]"
                            >
                              {String(row[resource.titleField] ?? '—')}
                            </button>
                          ) : (
                            <Cell row={row} column={column} />
                          )}
                        </td>
                      ))}
                      <td className="px-3 py-2.5">
                        <div className="flex justify-end gap-1">
                          <Button
                            size="iconSm"
                            variant="ghost"
                            onClick={() => openEdit(row)}
                            aria-label={t('dashboard.edit')}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="iconSm"
                            variant="ghost"
                            onClick={() => remove([row.id])}
                            aria-label={t('dashboard.delete')}
                            className="hover:text-[var(--danger)]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <p className="mt-2.5 text-[12.5px] text-[var(--text-dim)]">
        {visible.length} of {rows.length} records. Drag rows to reorder; click a title to edit.
      </p>

      <Dialog
        open={creating || Boolean(drawer)}
        onOpenChange={(open) => {
          if (!open) {
            setCreating(false);
            setDrawer(null);
          }
        }}
        title={
          creating
            ? `${t('dashboard.new')}: ${resource.label}`
            : `${t('dashboard.edit')}: ${String(drawer?.[resource.titleField] ?? '')}`
        }
        description={
          creating
            ? 'Fields map directly to the Prisma schema.'
            : 'Changes apply optimistically and revert on failure.'
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          {resource.fields.map((field) => {
            const value = draft[field.key];
            if (field.kind === 'textarea') {
              return (
                <div key={field.key} className="sm:col-span-2">
                  <Field label={field.label}>
                    {(props) => (
                      <Textarea
                        {...props}
                        rows={field.key === 'content' ? 12 : 3}
                        value={String(value ?? '')}
                        onChange={(e) => setDraft((prev) => ({ ...prev, [field.key]: e.target.value }))}
                        className={field.key === 'content' ? 'font-mono text-[12px]' : ''}
                      />
                    )}
                  </Field>
                </div>
              );
            }
            if (field.kind === 'list') {
              return (
                <div key={field.key} className="sm:col-span-2">
                  <Field label={`${field.label} (comma separated)`}>
                    {(props) => (
                      <Input
                        {...props}
                        value={Array.isArray(value) ? value.join(', ') : String(value ?? '')}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            [field.key]: e.target.value
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean),
                          }))
                        }
                      />
                    )}
                  </Field>
                </div>
              );
            }
            if (field.kind === 'select') {
              return (
                <div key={field.key} className="flex flex-col">
                  <span className="mono-label mb-1.5 block">{field.label}</span>
                  <Select
                    label={field.label}
                    value={String(value ?? field.options?.[0] ?? '')}
                    onChange={(next) => setDraft((prev) => ({ ...prev, [field.key]: next }))}
                    options={(field.options ?? []).map((option) => ({ value: option, label: option }))}
                    className="h-[42px] w-full"
                  />
                </div>
              );
            }
            if (field.kind === 'boolean') {
              return (
                <label
                  key={field.key}
                  className="flex items-center gap-2.5 rounded-[8px] border border-[var(--line)] bg-[var(--surface-2)] px-3 py-2.5"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(value)}
                    onChange={(e) => setDraft((prev) => ({ ...prev, [field.key]: e.target.checked }))}
                    className="h-3.5 w-3.5 accent-[var(--accent)]"
                  />
                  <span className="text-[13px] text-[var(--text-muted)]">{field.label}</span>
                </label>
              );
            }
            return (
              <Field key={field.key} label={field.label}>
                {(props) => (
                  <Input
                    {...props}
                    type={field.kind === 'number' ? 'number' : field.kind === 'date' ? 'date' : 'text'}
                    value={field.kind === 'date' && value ? String(value).slice(0, 10) : String(value ?? '')}
                    onChange={(e) => setDraft((prev) => ({ ...prev, [field.key]: e.target.value }))}
                  />
                )}
              </Field>
            );
          })}
        </div>

        <div className="mt-6 flex justify-end gap-2 border-t border-[var(--line)] pt-4">
          <Button
            variant="ghost"
            onClick={() => {
              setCreating(false);
              setDrawer(null);
            }}
          >
            {t('dashboard.cancel')}
          </Button>
          <Button onClick={persist}>{t('dashboard.save')}</Button>
        </div>
      </Dialog>
    </div>
  );
}
