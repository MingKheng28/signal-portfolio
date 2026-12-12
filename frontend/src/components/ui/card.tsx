import { cn } from '@/lib/utils';

export function Card({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('panel rounded-[12px]', className)} {...props}>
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
      className={cn('font-display text-[15px] font-semibold tracking-tight text-[var(--text)]', className)}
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
  children,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & {
  tone?: 'neutral' | 'signal' | 'success' | 'warning' | 'danger' | 'info' | 'data' | 'pulse' | 'forge';
}) {
  const tones: Record<string, string> = {
    neutral: 'border-[var(--line-strong)] text-[var(--text-dim)] bg-[var(--surface-2)]',
    signal:
      'border-[var(--color-signal-500)] text-[var(--color-signal-300)] bg-[color-mix(in_srgb,var(--color-signal-500)_14%,transparent)]',
    forge:
      'border-[var(--color-forge-500)] text-[var(--color-forge-400)] bg-[color-mix(in_srgb,var(--color-forge-500)_14%,transparent)]',
    success:
      'border-[var(--color-verify-500)] text-[var(--color-verify-400)] bg-[color-mix(in_srgb,var(--color-verify-500)_14%,transparent)]',
    warning:
      'border-[var(--color-forge-500)] text-[var(--color-forge-400)] bg-[color-mix(in_srgb,var(--color-forge-500)_14%,transparent)]',
    danger:
      'border-[var(--color-alert-500)] text-[var(--color-alert-400)] bg-[color-mix(in_srgb,var(--color-alert-500)_14%,transparent)]',
    info: 'border-[var(--color-flux-500)] text-[var(--color-flux-400)] bg-[color-mix(in_srgb,var(--color-flux-500)_14%,transparent)]',
    data: 'border-[var(--color-data-500)] text-[var(--color-data-400)] bg-[color-mix(in_srgb,var(--color-data-500)_14%,transparent)]',
    pulse:
      'border-[var(--color-pulse-500)] text-[var(--color-pulse-400)] bg-[color-mix(in_srgb,var(--color-pulse-500)_14%,transparent)]',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] tracking-[0.1em] uppercase',
        tones[tone],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}

export function Progress({
  value,
  tone = 'signal',
  className,
}: {
  value: number;
  tone?: string;
  className?: string;
}) {
  const colors: Record<string, string> = {
    signal: 'var(--color-signal-400)',
    success: 'var(--color-verify-400)',
    warning: 'var(--color-forge-400)',
    danger: 'var(--color-alert-400)',
    data: 'var(--color-data-400)',
    pulse: 'var(--color-pulse-400)',
    info: 'var(--color-flux-400)',
  };
  return (
    <div
      className={cn(
        'h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-2)] ring-1 ring-[var(--line)] ring-inset',
        className,
      )}
      role="progressbar"
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full rounded-full transition-[width] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
        style={{
          width: `${Math.max(0, Math.min(100, value))}%`,
          background: `linear-gradient(90deg, color-mix(in srgb, ${colors[tone] ?? colors.signal} 55%, transparent), ${colors[tone] ?? colors.signal})`,
          boxShadow: `0 0 12px -2px ${colors[tone] ?? colors.signal}`,
        }}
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
  const accents: Record<string, string> = {
    signal: 'var(--color-signal-400)',
    forge: 'var(--color-forge-400)',
    data: 'var(--color-data-400)',
    pulse: 'var(--color-pulse-400)',
    verify: 'var(--color-verify-400)',
    flux: 'var(--color-flux-400)',
  };
  return (
    <div className="panel group relative overflow-hidden rounded-[10px] px-4 py-3.5 transition-transform duration-300 hover:-translate-y-0.5">
      <div
        className="absolute inset-x-0 top-0 h-px opacity-70"
        style={{
          background: `linear-gradient(90deg, transparent, ${accents[tone] ?? accents.signal}, transparent)`,
        }}
      />
      <div className="mono-label truncate">{label}</div>
      <div
        className="mt-1.5 font-display text-2xl font-bold tabular-nums"
        style={{ color: accents[tone] ?? accents.signal }}
      >
        {value}
      </div>
      {hint ? <div className="mt-1 truncate text-[11px] text-[var(--text-faint)]">{hint}</div> : null}
    </div>
  );
}
