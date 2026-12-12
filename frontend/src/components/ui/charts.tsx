'use client';

import { useId, useMemo } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

/** Charts are hand-drawn SVG: no chart dependency, full palette control, direct labels. */

export function DonutChart({
  data,
  size = 190,
  thickness = 22,
  centerLabel,
  centerValue,
}: {
  data: { name: string; value: number; color: string }[];
  size?: number;
  thickness?: number;
  centerLabel?: string;
  centerValue?: string;
}) {
  const id = useId();
  const total = data.reduce((a, b) => a + b.value, 0) || 1;
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="flex items-center gap-5">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label="Language distribution"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--surface-2)"
          strokeWidth={thickness}
        />
        {data.map((slice, i) => {
          const fraction = slice.value / total;
          const dash = fraction * circumference;
          const element = (
            <motion.circle
              key={`${id}-${i}`}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={slice.color}
              strokeWidth={thickness}
              strokeDasharray={`${dash} ${circumference - dash}`}
              strokeDashoffset={-offset}
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.07 }}
              style={{ filter: `drop-shadow(0 0 6px ${slice.color}55)` }}
            >
              <title>{`${slice.name}: ${slice.value}%`}</title>
            </motion.circle>
          );
          offset += dash;
          return element;
        })}
        {centerValue ? (
          <>
            <text
              x="50%"
              y="47%"
              textAnchor="middle"
              className="fill-[var(--text)] font-display text-[22px] font-bold"
            >
              {centerValue}
            </text>
            <text
              x="50%"
              y="60%"
              textAnchor="middle"
              className="fill-[var(--text-faint)] font-mono text-[8.5px] tracking-[0.14em] uppercase"
            >
              {centerLabel}
            </text>
          </>
        ) : null}
      </svg>
      <ul className="flex-1 space-y-1.5">
        {data.map((slice) => (
          <li key={slice.name} className="flex items-center gap-2 text-[12.5px]">
            <span className="h-2 w-2 shrink-0 rounded-[2px]" style={{ background: slice.color }} />
            <span className="flex-1 truncate text-[var(--text-muted)]">{slice.name}</span>
            <span className="font-mono text-[var(--text-dim)] tabular-nums">{slice.value}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function BarChart({
  data,
  max = 100,
  unit = '',
  height = 168,
}: {
  data: { name: string; value: number; color: string; hint?: string }[];
  max?: number;
  unit?: string;
  height?: number;
}) {
  return (
    <div className="flex items-end gap-2" style={{ height }}>
      {data.map((bar, i) => (
        <div key={bar.name} className="group flex h-full flex-1 flex-col items-center justify-end gap-2">
          <span className="font-mono text-[10.5px] text-[var(--text-dim)] tabular-nums opacity-0 transition-opacity group-hover:opacity-100">
            {bar.value}
            {unit}
          </span>
          <motion.div
            className="relative w-full rounded-t-[4px]"
            style={{
              background: `linear-gradient(180deg, ${bar.color}, color-mix(in srgb, ${bar.color} 32%, transparent))`,
              boxShadow: `0 0 18px -6px ${bar.color}`,
            }}
            initial={{ height: 0 }}
            whileInView={{ height: `${(bar.value / max) * 100}%` }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="absolute inset-x-0 top-0 h-px bg-white/40" />
          </motion.div>
          <span
            className="w-full truncate text-center font-mono text-[9.5px] tracking-[0.06em] text-[var(--text-faint)] uppercase"
            title={bar.hint ?? bar.name}
          >
            {bar.name}
          </span>
        </div>
      ))}
    </div>
  );
}

export function RadarChart({
  data,
  size = 240,
}: {
  data: { name: string; value: number; color?: string }[];
  size?: number;
}) {
  const center = size / 2;
  const radius = size / 2 - 34;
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
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label="Specialization radar"
      className="mx-auto"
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
        fill="color-mix(in srgb, var(--color-signal-400) 22%, transparent)"
        stroke="var(--color-signal-400)"
        strokeWidth="1.6"
        initial={{ opacity: 0, scale: 0.85 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        style={{ transformOrigin: 'center', filter: 'drop-shadow(0 0 10px var(--glow))' }}
      />
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r="3" fill={data[i]?.color ?? 'var(--color-signal-300)'} />
          <text
            x={center + Math.cos(p.angle) * (radius + 18)}
            y={center + Math.sin(p.angle) * (radius + 18)}
            textAnchor={
              Math.abs(Math.cos(p.angle)) < 0.3 ? 'middle' : Math.cos(p.angle) > 0 ? 'start' : 'end'
            }
            dominantBaseline="middle"
            className="fill-[var(--text-dim)] font-mono text-[8.5px] tracking-[0.06em] uppercase"
          >
            {p.label.length > 16 ? `${p.label.slice(0, 15)}…` : p.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function ActivityHeatmap({ days }: { days: { date: string; count: number; level: number }[] }) {
  const weeks = useMemo(() => {
    const out: { date: string; count: number; level: number }[][] = [];
    for (let i = 0; i < days.length; i += 7) out.push(days.slice(i, i + 7));
    return out;
  }, [days]);

  const colors = [
    'var(--surface-2)',
    'color-mix(in srgb, var(--color-signal-500) 32%, transparent)',
    'color-mix(in srgb, var(--color-signal-400) 55%, transparent)',
    'var(--color-signal-400)',
    'var(--color-verify-400)',
  ];

  return (
    <div>
      <div className="no-scrollbar flex gap-[3px] overflow-x-auto pb-1">
        {weeks.map((week, wi) => (
          <div key={wi} className="flex flex-col gap-[3px]">
            {week.map((day) => (
              <span
                key={day.date}
                title={`${day.date}: ${day.count} events`}
                className="h-[11px] w-[11px] rounded-[2px] ring-1 ring-[var(--line)] transition-transform ring-inset hover:scale-125"
                style={{ background: colors[day.level] ?? colors[0] }}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="mt-2.5 flex items-center gap-2 font-mono text-[10px] text-[var(--text-faint)]">
        <span>less</span>
        {colors.map((color, i) => (
          <span
            key={i}
            className="h-[10px] w-[10px] rounded-[2px] ring-1 ring-[var(--line)] ring-inset"
            style={{ background: color }}
          />
        ))}
        <span>more</span>
      </div>
    </div>
  );
}

export function Sparkline({
  values,
  color = 'var(--color-signal-400)',
  height = 44,
}: {
  values: number[];
  color?: string;
  height?: number;
}) {
  const id = useId();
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
      aria-label="Trend"
    >
      <defs>
        <linearGradient id={`spark-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.35" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`0,${height} ${points.join(' ')} ${width},${height}`} fill={`url(#spark-${id})`} />
      <polyline
        points={points.join(' ')}
        fill="none"
        stroke={color}
        strokeWidth="1.4"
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
      ? 'var(--color-verify-400)'
      : score >= 65
        ? 'var(--color-signal-400)'
        : score >= 45
          ? 'var(--color-forge-400)'
          : 'var(--color-alert-400)';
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
          style={{ filter: `drop-shadow(0 0 8px ${tone})` }}
        />
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">
        <span
          className={cn('font-display text-[30px] leading-none font-bold tabular-nums')}
          style={{ color: tone }}
        >
          {score}
        </span>
        <span className="mt-1 font-mono text-[9px] tracking-[0.14em] text-[var(--text-faint)] uppercase">
          {label}
        </span>
      </div>
    </div>
  );
}
