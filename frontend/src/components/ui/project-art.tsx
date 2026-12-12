import { hashString, seededRandom } from '@/lib/utils';
import type { Project } from '@/content';

const PALETTES = [
  ['#22D3EE', '#3B82F6', '#8B5CF6'],
  ['#F59E0B', '#EF4444', '#EC4899'],
  ['#84CC16', '#22D3EE', '#3B82F6'],
  ['#EC4899', '#8B5CF6', '#22D3EE'],
  ['#F97316', '#FBBF24', '#84CC16'],
  ['#06B6D4', '#0EA5E9', '#6366F1'],
];

/**
 * Deterministic procedural cover art. Every project gets a distinct, on-brand
 * schematic instead of a stock screenshot or a missing image.
 */
export function ProjectArt({ project, className }: { project: Project; className?: string }) {
  const seed = hashString(project.slug);
  const rand = seededRandom(seed);
  const palette = PALETTES[seed % PALETTES.length]!;
  const id = `art-${project.slug}`;

  const nodes = Array.from({ length: 16 }, () => ({
    x: 12 + rand() * 296,
    y: 14 + rand() * 132,
    r: 1.6 + rand() * 4.2,
    c: palette[Math.floor(rand() * palette.length)]!,
  }));

  const links: { a: number; b: number }[] = [];
  for (let i = 0; i < nodes.length; i += 1) {
    for (let j = i + 1; j < nodes.length; j += 1) {
      const dx = nodes[i]!.x - nodes[j]!.x;
      const dy = nodes[i]!.y - nodes[j]!.y;
      if (Math.sqrt(dx * dx + dy * dy) < 78) links.push({ a: i, b: j });
    }
  }

  const bars = Array.from({ length: 22 }, () => 8 + rand() * 46);

  return (
    <svg
      viewBox="0 0 320 160"
      className={className}
      role="img"
      aria-label={`${project.title} schematic`}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={palette[0]} stopOpacity="0.16" />
          <stop offset="52%" stopColor={palette[1]} stopOpacity="0.07" />
          <stop offset="100%" stopColor={palette[2]} stopOpacity="0.18" />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="28%" cy="22%" r="72%">
          <stop offset="0%" stopColor={palette[0]} stopOpacity="0.4" />
          <stop offset="100%" stopColor={palette[0]} stopOpacity="0" />
        </radialGradient>
        <pattern id={`${id}-grid`} width="16" height="16" patternUnits="userSpaceOnUse">
          <path d="M16 0H0V16" fill="none" stroke={palette[0]} strokeOpacity="0.12" strokeWidth="0.5" />
        </pattern>
      </defs>

      <rect width="320" height="160" fill="var(--color-ink-900)" />
      <rect width="320" height="160" fill={`url(#${id}-bg)`} />
      <rect width="320" height="160" fill={`url(#${id}-grid)`} />
      <rect width="320" height="160" fill={`url(#${id}-glow)`} />

      {links.slice(0, 34).map((link, i) => (
        <line
          key={i}
          x1={nodes[link.a]!.x}
          y1={nodes[link.a]!.y}
          x2={nodes[link.b]!.x}
          y2={nodes[link.b]!.y}
          stroke={palette[i % palette.length]}
          strokeOpacity="0.34"
          strokeWidth="0.7"
        />
      ))}

      {nodes.map((node, i) => (
        <g key={i}>
          <circle cx={node.x} cy={node.y} r={node.r * 2.6} fill={node.c} opacity="0.1" />
          <circle cx={node.x} cy={node.y} r={node.r} fill={node.c} opacity="0.95" />
        </g>
      ))}

      <g opacity="0.5">
        {bars.map((h, i) => (
          <rect
            key={i}
            x={12 + i * 13.6}
            y={152 - h}
            width="6"
            height={h}
            rx="1"
            fill={palette[i % palette.length]}
            opacity={0.28 + (i % 4) * 0.14}
          />
        ))}
      </g>

      <text
        x="14"
        y="24"
        className="font-mono"
        fontSize="8"
        fill={palette[0]}
        opacity="0.9"
        letterSpacing="1.6"
      >
        {project.language?.toUpperCase() ?? 'SYSTEM'}
      </text>
      <text
        x="306"
        y="24"
        textAnchor="end"
        className="font-mono"
        fontSize="8"
        fill="var(--color-ink-300)"
        letterSpacing="1.4"
      >
        {project.status}
      </text>
    </svg>
  );
}
