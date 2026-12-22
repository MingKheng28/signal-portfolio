import { cn } from '@/lib/utils';

/**
 * Tone names predate the garden palette and are kept so call sites keep working.
 * `base` is for borders, tints and fills; `ink` is the AA-safe text colour.
 */
const TONES: Record<string, { base: string; ink: string }> = {
  signal: { base: 'var(--accent)', ink: 'var(--accent)' },
  flux: { base: 'var(--info)', ink: 'var(--info-ink)' },
  info: { base: 'var(--info)', ink: 'var(--info-ink)' },
  pulse: { base: 'var(--petal)', ink: 'var(--petal-ink)' },
  forge: { base: 'var(--warning)', ink: 'var(--warning-ink)' },
  warning: { base: 'var(--warning)', ink: 'var(--warning-ink)' },
  verify: { base: 'var(--success)', ink: 'var(--success-ink)' },
  success: { base: 'var(--success)', ink: 'var(--success-ink)' },
  data: { base: 'var(--bark)', ink: 'var(--bark-ink)' },
  danger: { base: 'var(--danger)', ink: 'var(--danger-ink)' },
};
const toneOf = (tone: string) => TONES[tone] ?? TONES.signal!;

export function Card({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('panel rounded-[var(--radius-leaf)]', className)} {...props}>
      {children}
    </div>
  );
}

export function CardHeader({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'flex items-start justify-between gap-4 border-b border-[var(--line)] px-5 py-4',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardTitle({ className, children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn('font-display text-[17px] leading-snug font-medium text-[var(--text)]', className)}
      {...props}
    >
      {children}
    </h3>
  );
}

export function CardBody({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('px-5 py-4', className)} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('flex items-center gap-3 border-t border-[var(--line)] px-5 py-3', className)}
      {...props}
    >
      {children}
    </div>
  );
}

export function Badge({
  className,
  tone = 'neutral',
  style,
  children,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & {
  tone?: 'neutral' | 'signal' | 'success' | 'warning' | 'danger' | 'info' | 'data' | 'pulse' | 'forge';
}) {
  const { base, ink } = toneOf(tone);
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11.5px] font-medium',
        tone === 'neutral' && 'border-[var(--line-strong)] bg-[var(--surface-2)] text-[var(--text-dim)]',
        className,
      )}
      style={
        tone === 'neutral'
          ? style
          : {
              color: ink,
              borderColor: `color-mix(in srgb, ${base} 45%, var(--surface))`,
              background: `color-mix(in srgb, ${base} 9%, var(--surface))`,
              ...style,
            }
      }
      {...props}
    >
      {children}
    </span>
  );
}

export function Progress({
  value,
  tone = 'signal',
  label,
  className,
}: {
  value: number;
  tone?: string;
  /** What is being measured. A progressbar needs a name. */
  label: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-2)] ring-1 ring-[var(--line)] ring-inset',
        className,
      )}
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full rounded-full transition-[width] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
        style={{ width: `${Math.max(0, Math.min(100, value))}%`, background: toneOf(tone).base }}
      />
    </div>
  );
}

export function Separator({
  className,
  orientation = 'horizontal',
}: {
  className?: string;
  orientation?: 'horizontal' | 'vertical';
}) {
  return (
    <div
      role="separator"
      aria-orientation={orientation}
      className={cn(
        orientation === 'horizontal' ? 'h-px w-full' : 'w-px self-stretch',
        'bg-[var(--line)]',
        className,
      )}
    />
  );
}

export function StatTile({
  label,
  value,
  hint,
  tone = 'signal',
}: {
  label: string;
  value: string | number;
  hint?: string;
  tone?: string;
}) {
  return (
    <div className="panel rounded-[var(--radius-leaf)] px-4 py-3.5">
      <div className="flex items-center gap-2">
        <span
          className="h-1.5 w-1.5 shrink-0 rounded-[50%_50%_50%_0]"
          style={{ background: toneOf(tone).base }}
        />
        <div className="mono-label truncate">{label}</div>
      </div>
      <div className="mt-1.5 font-mono text-[22px] leading-tight font-medium text-[var(--text)] tabular-nums">
        {value}
      </div>
      {hint ? <div className="mt-1 truncate text-[11.5px] text-[var(--text-faint)]">{hint}</div> : null}
    </div>
  );
}
