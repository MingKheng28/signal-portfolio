'use client';

import { useId, useMemo } from 'react';
import { motion } from 'framer-motion';

/** Charts are hand-drawn SVG: no chart dependency, full palette control, direct labels. */

/**
 * Slot per language, so a language keeps its colour whatever else is on the
 * chart. Order follows --chart-1..6, where neighbours are checked to stay apart
 * for colour-blind readers. Anything past six is grouped as "Other".
 */
const LANGUAGE_SLOT: Record<string, number> = {
  HTML: 1,
  TypeScript: 2,
  Java: 3,
  'C#': 4,
  JavaScript: 5,
  Shell: 6,
};

export function languageColor(name: string | null | undefined): string {
  const slot = name ? LANGUAGE_SLOT[name] : undefined;
  return slot ? `var(--chart-${slot})` : 'var(--chart-other)';
}

/** Second channel beside hue: even slots are hatched. */
const isHatched = (name: string) => (LANGUAGE_SLOT[name] ?? 1) % 2 === 0;

function Hatch({ id }: { id: string }) {
  return (
    <pattern id={id} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="1.6" height="5" fill="var(--surface)" opacity="0.6" />
    </pattern>
  );
}

export function LanguageSwatch({ name }: { name: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 12 12" className="h-3 w-3 shrink-0" aria-hidden="true">
      <defs>
        <Hatch id={id} />
      </defs>
      <rect width="12" height="12" rx="3" fill={languageColor(name)} />
      {isHatched(name) ? <rect width="12" height="12" rx="3" fill={`url(#${id})`} /> : null}
    </svg>
  );
}

/** Language shares. The list beside the ring carries every name and value. */
export function LanguageDonut({
  data,
  label,
  otherLabel,
  centerLabel,
}: {
  data: { name: string; value: number }[];
  label: string;
  otherLabel: string;
  centerLabel: string;
}) {
  const id = useId();
  const size = 168;
  const thickness = 24;
  const named = data.filter((d) => LANGUAGE_SLOT[d.name]);
  const rest = data.filter((d) => !LANGUAGE_SLOT[d.name]).reduce((sum, d) => sum + d.value, 0);
  const slices = rest > 0 ? [...named, { name: otherLabel, value: rest }] : named;
  const total = slices.reduce((sum, d) => sum + d.value, 0) || 1;
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  const gap = slices.length > 1 ? 2 : 0;
  let offset = 0;

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={label}
        className="shrink-0"
      >
        <defs>
          <Hatch id={id} />
        </defs>
        {slices.map((slice) => {
          const length = (slice.value / total) * circumference;
          const ring = {
            cx: size / 2,
            cy: size / 2,
            r: radius,
            fill: 'none',
            strokeWidth: thickness,
            strokeDasharray: `${Math.max(length - gap, 1)} ${circumference}`,
            strokeDashoffset: -offset,
            transform: `rotate(-90 ${size / 2} ${size / 2})`,
          };
          offset += length;
          return (
            <g key={slice.name} className="transition-opacity hover:opacity-80">
              <title>{`${slice.name}: ${slice.value}%`}</title>
              <circle {...ring} stroke={languageColor(slice.name)} />
              {isHatched(slice.name) ? <circle {...ring} stroke={`url(#${id})`} /> : null}
            </g>
          );
        })}
        <text x="50%" y="50%" textAnchor="middle" className="fill-[var(--text)] font-mono text-[24px]">
          {data.length}
        </text>
        <text x="50%" y="61%" textAnchor="middle" className="fill-[var(--text-dim)] text-[12px]">
          {centerLabel}
        </text>
      </svg>
      <ul className="min-w-[130px] flex-1 space-y-1.5">
        {slices.map((slice) => (
          <li key={slice.name} className="flex items-center gap-2 text-[13px]">
            <LanguageSwatch name={slice.name} />
            <span className="flex-1 truncate text-[var(--text-muted)]">{slice.name}</span>
            <span className="font-mono text-[12.5px] text-[var(--text-dim)] tabular-nums">
              {slice.value}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** One series, so one hue. Values are always printed, never hover-only. */
export function BarChart({
  data,
  max = 100,
  height = 168,
}: {
  data: { name: string; value: number; hint?: string }[];
  max?: number;
  height?: number;
}) {
  return (
    <div className="flex items-end gap-2" style={{ height }}>
      {data.map((bar, i) => (
        <div
          key={bar.hint ?? bar.name}
          title={`${bar.hint ?? bar.name}: ${bar.value}`}
          className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5"
        >
          <span className="font-mono text-[12px] text-[var(--text-dim)] tabular-nums">{bar.value}</span>
          <motion.div
            className="w-full max-w-10 rounded-t-[4px] bg-[var(--chart-1)] transition-opacity group-hover:opacity-80"
            initial={{ height: 0 }}
            whileInView={{ height: `${(bar.value / max) * 100}%` }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
          />
          <span className="w-full truncate text-center font-mono text-[11px] text-[var(--text-dim)]">
            {bar.name}
          </span>
        </div>
      ))}
    </div>
  );
}

/** Breaks a long axis label into two lines at the space nearest its middle. */
function wrapLabel(label: string) {
  if (label.length < 13 || !label.includes(' ')) return [label];
  const spaces = [...label.matchAll(/ /g)].map((m) => m.index);
  const middle = label.length / 2;
  const at = spaces.reduce((a, b) => (Math.abs(b - middle) < Math.abs(a - middle) ? b : a));
  return [label.slice(0, at), label.slice(at + 1)];
}

export function RadarChart({
  data,
  label,
  size = 240,
}: {
  data: { name: string; value: number }[];
  label: string;
  size?: number;
}) {
  const center = size / 2;
  const radius = size / 2 - 40;
  const points = useMemo(() => {
    return data.map((d, i) => {
      const angle = (i / data.length) * Math.PI * 2 - Math.PI / 2;
      const r = (d.value / 100) * radius;
      return {
        x: center + Math.cos(angle) * r,
        y: center + Math.sin(angle) * r,
        angle,
        label: d.name,
        value: d.value,
      };
    });
  }, [data, center, radius]);

  const path = points.map((p) => `${p.x},${p.y}`).join(' ');
  const rings = [0.25, 0.5, 0.75, 1];

  return (
    <svg
      /* Wider than tall: the side labels need the room. */
      viewBox={`-50 0 ${size + 100} ${size}`}
      role="img"
      aria-label={label}
      className="mx-auto h-auto w-full max-w-[380px]"
    >
      {rings.map((ring) => (
        <polygon
          key={ring}
          points={data
            .map((_, i) => {
              const angle = (i / data.length) * Math.PI * 2 - Math.PI / 2;
              return `${center + Math.cos(angle) * radius * ring},${center + Math.sin(angle) * radius * ring}`;
            })
            .join(' ')}
          fill="none"
          stroke="var(--line)"
          strokeWidth="1"
        />
      ))}
      {data.map((_, i) => {
        const angle = (i / data.length) * Math.PI * 2 - Math.PI / 2;
        return (
          <line
            key={i}
            x1={center}
            y1={center}
            x2={center + Math.cos(angle) * radius}
            y2={center + Math.sin(angle) * radius}
            stroke="var(--line)"
            strokeWidth="1"
          />
        );
      })}
      <motion.polygon
        points={path}
        fill="color-mix(in srgb, var(--sage) 35%, transparent)"
        stroke="var(--accent)"
        strokeWidth="1.6"
        initial={{ opacity: 0, scale: 0.85 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        style={{ transformOrigin: 'center' }}
      />
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r="3" fill="var(--accent)" />
          <text
            x={center + Math.cos(p.angle) * (radius + 18)}
            y={center + Math.sin(p.angle) * (radius + 18)}
            textAnchor={
              Math.abs(Math.cos(p.angle)) < 0.3 ? 'middle' : Math.cos(p.angle) > 0 ? 'start' : 'end'
            }
            dominantBaseline="middle"
            className="fill-[var(--text-dim)] text-[12px]"
          >
            {wrapLabel(p.label).map((line, n, lines) => (
              <tspan
                key={line}
                x={center + Math.cos(p.angle) * (radius + 18)}
                dy={n === 0 ? `${(1 - lines.length) * 0.6}em` : '1.2em'}
              >
                {line}
              </tspan>
            ))}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function ActivityHeatmap({
  days,
  less,
  more,
}: {
  days: { date: string; count: number; level: number }[];
  less: string;
  more: string;
}) {
  const weeks = useMemo(() => {
    const out: { date: string; count: number; level: number }[][] = [];
    for (let i = 0; i < days.length; i += 7) out.push(days.slice(i, i + 7));
    return out;
  }, [days]);

  const colors = [
    'var(--surface-2)',
    'color-mix(in srgb, var(--accent) 25%, var(--surface))',
    'color-mix(in srgb, var(--accent) 50%, var(--surface))',
    'color-mix(in srgb, var(--accent) 75%, var(--surface))',
    'var(--accent)',
  ];

  return (
    <div>
      <div className="no-scrollbar flex gap-[3px] overflow-x-auto pb-1">
        {weeks.map((week, wi) => (
          <div key={wi} className="flex flex-col gap-[3px]">
            {week.map((day) => (
              <span
                key={day.date}
                title={`${day.date}: ${day.count}`}
                className="h-[11px] w-[11px] rounded-[2px] ring-1 ring-[var(--line)] transition-transform ring-inset hover:scale-125"
                style={{ background: colors[day.level] ?? colors[0] }}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="mt-2.5 flex items-center gap-2 text-[12px] text-[var(--text-dim)]">
        <span>{less}</span>
        {colors.map((color, i) => (
          <span
            key={i}
            className="h-[10px] w-[10px] rounded-[2px] ring-1 ring-[var(--line)] ring-inset"
            style={{ background: color }}
          />
        ))}
        <span>{more}</span>
      </div>
    </div>
  );
}

export function Sparkline({
  values,
  label,
  color = 'var(--accent)',
  height = 44,
}: {
  values: number[];
  label: string;
  color?: string;
  height?: number;
}) {
  const max = Math.max(...values, 1);
  const width = 100;
  const points = values.map(
    (v, i) => `${(i / Math.max(values.length - 1, 1)) * width},${height - (v / max) * (height - 6) - 3}`,
  );
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      className="w-full"
      style={{ height }}
      role="img"
      aria-label={label}
    >
      <polygon points={`0,${height} ${points.join(' ')} ${width},${height}`} fill={color} opacity="0.1" />
      <polyline
        points={points.join(' ')}
        fill="none"
        stroke={color}
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export function ScoreRing({ score, label, size = 132 }: { score: number; label: string; size?: number }) {
  const radius = (size - 14) / 2;
  const circumference = 2 * Math.PI * radius;
  const tone =
    score >= 80
      ? 'var(--success-ink)'
      : score >= 65
        ? 'var(--accent)'
        : score >= 45
          ? 'var(--warning-ink)'
          : 'var(--danger-ink)';
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--surface-2)"
          strokeWidth="7"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={tone}
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference - (score / 100) * circumference }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">
        <span
          className={'font-mono text-[30px] leading-none font-medium tabular-nums'}
          style={{ color: tone }}
        >
          {score}
        </span>
        <span className="mt-1.5 max-w-[84px] text-[12px] leading-tight text-[var(--text-dim)]">{label}</span>
      </div>
    </div>
  );
}
