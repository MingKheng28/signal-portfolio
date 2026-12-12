'use client';

import * as SliderPrimitive from '@radix-ui/react-slider';
import * as SwitchPrimitive from '@radix-ui/react-switch';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import * as SelectPrimitive from '@radix-ui/react-select';
import { Check, ChevronDown, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Slider({
  label,
  value,
  min = 0,
  max = 100,
  step = 1,
  unit = '',
  onChange,
  className,
}: {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  onChange: (value: number) => void;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div className="flex items-baseline justify-between gap-2">
        <span className="mono-label">{label}</span>
        <span className="font-mono text-[11px] text-[var(--accent)] tabular-nums">
          {value}
          {unit}
        </span>
      </div>
      <SliderPrimitive.Root
        className="relative flex h-4 w-full touch-none items-center select-none"
        value={[value]}
        min={min}
        max={max}
        step={step}
        onValueChange={([v]) => onChange(v ?? min)}
        aria-label={label}
      >
        <SliderPrimitive.Track className="relative h-[3px] w-full grow overflow-hidden rounded-full bg-[var(--surface-2)] ring-1 ring-[var(--line)] ring-inset">
          <SliderPrimitive.Range className="absolute h-full bg-gradient-to-r from-[var(--color-signal-600)] to-[var(--color-signal-300)]" />
        </SliderPrimitive.Track>
        <SliderPrimitive.Thumb className="block h-3.5 w-3.5 rounded-full border border-[var(--color-signal-300)] bg-[var(--bg-elevated)] shadow-[0_0_10px_-1px_var(--glow)] transition-transform duration-150 hover:scale-125 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] active:scale-95" />
      </SliderPrimitive.Root>
    </div>
  );
}

export function Toggle({
  label,
  checked,
  onChange,
  hint,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  hint?: string;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 py-1">
      <span className="flex flex-col">
        <span className="mono-label">{label}</span>
        {hint ? <span className="text-[10.5px] text-[var(--text-faint)]">{hint}</span> : null}
      </span>
      <SwitchPrimitive.Root
        checked={checked}
        onCheckedChange={onChange}
        className={cn(
          'relative h-[18px] w-[34px] shrink-0 rounded-full border transition-colors duration-200',
          checked
            ? 'border-[var(--color-signal-400)] bg-[color-mix(in_srgb,var(--color-signal-500)_35%,transparent)]'
            : 'border-[var(--line-strong)] bg-[var(--surface-2)]',
        )}
      >
        <SwitchPrimitive.Thumb
          className={cn(
            'block h-[12px] w-[12px] rounded-full transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]',
            checked
              ? 'translate-x-[18px] bg-[var(--color-signal-300)] shadow-[0_0_8px_var(--glow)]'
              : 'translate-x-[3px] bg-[var(--text-faint)]',
          )}
        />
      </SwitchPrimitive.Root>
    </label>
  );
}

export const Tabs = TabsPrimitive.Root;

export function TabsList({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <TabsPrimitive.List
      className={cn(
        'no-scrollbar inline-flex items-center gap-1 overflow-x-auto rounded-[9px] border border-[var(--line)] bg-[var(--surface-2)] p-1',
        className,
      )}
    >
      {children}
    </TabsPrimitive.List>
  );
}

export function TabsTrigger({
  value,
  children,
  className,
}: {
  value: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <TabsPrimitive.Trigger
      value={value}
      className={cn(
        'rounded-[6px] px-3 py-1.5 font-mono text-[11px] tracking-[0.08em] whitespace-nowrap text-[var(--text-dim)] uppercase transition-all duration-200 hover:text-[var(--text)] data-[state=active]:bg-[var(--accent)] data-[state=active]:text-[var(--accent-ink)] data-[state=active]:shadow-[0_6px_18px_-10px_var(--glow)]',
        className,
      )}
    >
      {children}
    </TabsPrimitive.Trigger>
  );
}

export const TabsContent = TabsPrimitive.Content;

export function Tooltip({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <TooltipPrimitive.Provider delayDuration={200}>
      <TooltipPrimitive.Root>
        <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Content
            sideOffset={6}
            className="z-[90] rounded-[6px] border border-[var(--line-strong)] bg-[var(--overlay)] px-2.5 py-1.5 font-mono text-[11px] text-[var(--text)] shadow-lg backdrop-blur-md"
          >
            {label}
            <TooltipPrimitive.Arrow className="fill-[var(--line-strong)]" />
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  );
}

export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  className,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="data-[state=open]:animate-in data-[state=open]:fade-in fixed inset-0 z-[80] bg-[var(--scrim)] backdrop-blur-sm" />
        <DialogPrimitive.Content
          className={cn(
            'fixed top-1/2 left-1/2 z-[81] max-h-[88dvh] w-[min(94vw,720px)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[14px] border border-[var(--line-strong)] bg-[var(--bg-elevated)] shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)] focus:outline-none',
            className,
          )}
        >
          <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-[var(--line)] bg-[var(--bg-elevated)] px-5 py-4">
            <div>
              <DialogPrimitive.Title className="font-display text-lg font-semibold text-[var(--text)]">
                {title}
              </DialogPrimitive.Title>
              {description ? (
                <DialogPrimitive.Description className="mt-1 text-[13px] text-[var(--text-dim)]">
                  {description}
                </DialogPrimitive.Description>
              ) : null}
            </div>
            <DialogPrimitive.Close className="rounded-[6px] p-1.5 text-[var(--text-dim)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--text)]">
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </DialogPrimitive.Close>
          </div>
          <div className="px-5 py-4">{children}</div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export function Select({
  value,
  onChange,
  options,
  label,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  label: string;
  className?: string;
}) {
  return (
    <SelectPrimitive.Root value={value} onValueChange={onChange}>
      <SelectPrimitive.Trigger
        aria-label={label}
        className={cn(
          'inline-flex h-9 items-center justify-between gap-2 rounded-[8px] border border-[var(--line-strong)] bg-[var(--surface-2)] px-3 font-mono text-[11px] tracking-[0.06em] text-[var(--text-muted)] uppercase transition-colors hover:border-[var(--accent)] hover:text-[var(--text)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]',
          className,
        )}
      >
        <SelectPrimitive.Value />
        <SelectPrimitive.Icon>
          <ChevronDown className="h-3.5 w-3.5 opacity-60" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={6}
          className="z-[95] max-h-[320px] overflow-y-auto rounded-[9px] border border-[var(--line-strong)] bg-[var(--overlay)] p-1 shadow-xl backdrop-blur-md"
        >
          <SelectPrimitive.Viewport>
            {options.map((option) => (
              <SelectPrimitive.Item
                key={option.value}
                value={option.value}
                className="relative flex cursor-pointer items-center gap-2 rounded-[6px] px-2.5 py-1.5 font-mono text-[11.5px] text-[var(--text-muted)] transition-colors outline-none select-none data-[highlighted]:bg-[var(--surface-2)] data-[highlighted]:text-[var(--text)] data-[state=checked]:text-[var(--accent)]"
              >
                <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                <SelectPrimitive.ItemIndicator className="ml-auto">
                  <Check className="h-3 w-3" />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
