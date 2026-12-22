import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(value: string | Date | null | undefined, locale = 'en-US'): string {
  if (!value) return 'Present';
  const d = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString(locale, { month: 'short', year: 'numeric', timeZone: 'UTC' });
}

export function dateRange(
  start: string | Date | null,
  end: string | Date | null,
  locale = 'en-US',
  present = 'Present',
): string {
  return `${formatDate(start, locale)} — ${end ? formatDate(end, locale) : present}`;
}

/** Schooling in years only. An end date still ahead is marked as expected. */
export function yearRange(
  start: string,
  end: string | null,
  present = 'Present',
  expected = 'expected',
): string {
  const from = new Date(start).getUTCFullYear();
  if (!end) return `${from} — ${present}`;
  const to = new Date(end).getUTCFullYear();
  const years = from === to ? `${from}` : `${from} — ${to}`;
  return new Date(end).getTime() > Date.now() ? `${years} (${expected})` : years;
}

/** "Vy Nguyễn" → "Vy Nguyen", for parsers, fonts and headers that only take Latin letters. */
export function withoutMarks(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');
}

export function duration(start: string | Date | null, end: string | Date | null): string {
  if (!start) return '';
  const s = new Date(start).getTime();
  const e = end ? new Date(end).getTime() : Date.now();
  const months = Math.max(1, Math.round((e - s) / (30.44 * 86_400_000)));
  const years = Math.floor(months / 12);
  const rest = months % 12;
  if (years === 0) return `${rest} mo`;
  return rest === 0 ? `${years} yr` : `${years} yr ${rest} mo`;
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Minutes to read at ~220 words a minute; mirrors backend/src/lib/reading.ts. */
export function readingTime(text: string | null | undefined): number {
  const words = (text ?? '').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function compactNumber(value: number): string {
  return new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(value);
}

export function relativeTime(value: string | Date, locale = 'en'): string {
  const d = typeof value === 'string' ? new Date(value) : value;
  const diff = Date.now() - d.getTime();
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  const days = Math.round(diff / 86_400_000);
  if (Math.abs(days) < 1) return rtf.format(-Math.round(diff / 3_600_000), 'hour');
  if (Math.abs(days) < 30) return rtf.format(-days, 'day');
  if (Math.abs(days) < 365) return rtf.format(-Math.round(days / 30), 'month');
  return rtf.format(-Math.round(days / 365), 'year');
}

/** Deterministic pseudo-random in [0,1) — keeps procedural art stable across renders. */
export function seededRandom(seed: number): () => number {
  let state = seed >>> 0 || 1;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4_294_967_296;
  };
}

export function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}
