'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Copy, FileText, ImagePlus, RefreshCw, Trash2, UploadCloud } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge, Card, CardBody, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { clientApi } from '@/lib/data';
import { useLocale } from '@/lib/i18n';
import { deleteWithUndo } from '@/lib/undo';
import { cn, formatDate } from '@/lib/utils';

interface MediaAsset {
  id: string;
  filename: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  alt: string | null;
  driver: string;
  createdAt: string;
}

const ACCEPT = 'image/png,image/jpeg,image/webp,image/gif,image/avif,application/pdf';

function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

export function MediaLibrary({ token }: { token: string | null }) {
  const { t } = useLocale();
  const [items, setItems] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [alt, setAlt] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      setItems(await clientApi<MediaAsset[]>('/admin/media', { token }));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not load media');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void load();
  }, [load]);

  const uploadFiles = async (files: FileList | File[]) => {
    if (!token) return;
    const list = Array.from(files);
    if (!list.length) return;
    setUploading((n) => n + list.length);
    for (const file of list) {
      const body = new FormData();
      body.append('file', file);
      if (alt.trim()) body.append('alt', alt.trim());
      try {
        const row = await clientApi<MediaAsset>('/admin/media', { method: 'POST', body, token });
        setItems((prev) => [row, ...prev]);
        toast.success(`${file.name} ${t('dashboard.media.uploaded')}`);
      } catch (err) {
        toast.error(`${file.name}: ${err instanceof Error ? err.message : 'Upload failed'}`);
      } finally {
        setUploading((n) => n - 1);
      }
    }
    setAlt('');
    if (inputRef.current) inputRef.current.value = '';
  };

  const copyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success(t('dashboard.media.copied'));
    } catch {
      toast.error(url);
    }
  };

  const remove = (item: MediaAsset) => {
    const snapshot = items;
    setItems((prev) => prev.filter((m) => m.id !== item.id));
    deleteWithUndo({
      message: `${item.filename} ${t('dashboard.media.deleted')}`,
      undoLabel: t('dashboard.undo'),
      restore: () => setItems(snapshot),
      commit: () => clientApi(`/admin/media/${item.id}`, { method: 'DELETE', token }),
    });
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>{t('dashboard.media.upload')}</CardTitle>
        </CardHeader>
        <CardBody className="space-y-3">
          <label
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              void uploadFiles(e.dataTransfer.files);
            }}
            className={cn(
              'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-[var(--radius-leaf)] border border-dashed px-4 py-8 text-center transition-colors',
              dragging
                ? 'border-[var(--accent)] bg-[var(--surface-2)]'
                : 'border-[var(--line-strong)] hover:border-[var(--accent)]',
            )}
          >
            <UploadCloud className="h-6 w-6 text-[var(--accent)]" />
            <span className="text-sm text-[var(--text)]">
              {uploading ? `${t('dashboard.media.uploading')} (${uploading})…` : t('dashboard.media.drop')}
            </span>
            <span className="text-[12px] text-[var(--text-dim)]">PNG, JPEG, WebP, GIF, AVIF, PDF</span>
            <input
              ref={inputRef}
              type="file"
              accept={ACCEPT}
              multiple
              className="sr-only"
              onChange={(e) => e.target.files && void uploadFiles(e.target.files)}
            />
          </label>
          <Input
            value={alt}
            onChange={(e) => setAlt(e.target.value)}
            placeholder={t('dashboard.media.altPlaceholder')}
            aria-label={t('dashboard.media.altPlaceholder')}
            maxLength={300}
          />
        </CardBody>
      </Card>

      <div className="flex items-center justify-between">
        <p className="text-[13px] text-[var(--text-dim)]">
          {items.length} {t('dashboard.media.files')}
          {items[0] ? (
            <Badge tone="neutral" className="ml-2">
              {items[0].driver === 's3' ? 'S3' : 'local'}
            </Badge>
          ) : null}
        </p>
        <Button size="sm" variant="ghost" onClick={() => void load()} disabled={loading}>
          <RefreshCw className={cn('h-3.5 w-3.5', loading && 'animate-spin')} />
          {t('dashboard.media.refresh')}
        </Button>
      </div>

      {items.length === 0 && !loading ? (
        <p className="flex items-center gap-2 text-[13px] text-[var(--text-dim)]">
          <ImagePlus className="h-4 w-4" />
          {t('dashboard.media.empty')}
        </p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((item) => (
            <Card key={item.id} className="overflow-hidden">
              <a
                href={item.url}
                target="_blank"
                rel="noreferrer"
                className="flex aspect-[4/3] items-center justify-center bg-[var(--surface-2)]"
              >
                {item.mimeType.startsWith('image/') ? (
                  // eslint-disable-next-line @next/next/no-img-element -- served by the API from private storage
                  <img
                    src={item.url}
                    alt={item.alt ?? item.filename}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <FileText className="h-10 w-10 text-[var(--text-dim)]" />
                )}
              </a>
              <CardBody className="space-y-2">
                <p className="truncate text-[13px] font-medium text-[var(--text)]" title={item.filename}>
                  {item.filename}
                </p>
                <p className="text-[12px] text-[var(--text-dim)]">
                  {formatBytes(item.sizeBytes)} · {formatDate(item.createdAt)}
                </p>
                <div className="flex gap-1">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1"
                    onClick={() => void copyUrl(item.url)}
                  >
                    <Copy className="h-3.5 w-3.5" />
                    {t('dashboard.media.copy')}
                  </Button>
                  <Button
                    size="iconSm"
                    variant="ghost"
                    className="hover:text-[var(--danger)]"
                    aria-label={`Delete ${item.filename}`}
                    onClick={() => remove(item)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
