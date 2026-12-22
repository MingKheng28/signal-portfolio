'use client';

import { forwardRef } from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center rounded-[var(--radius-leaf)] gap-2 whitespace-nowrap font-medium transition-[color,background-color,border-color,transform,filter] duration-200 disabled:pointer-events-none disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--accent)] active:translate-y-px select-none',
  {
    variants: {
      variant: {
        primary:
          'bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--accent-strong)] shadow-[0_8px_20px_-12px_var(--glow)]',
        outline:
          'border border-[var(--sage)] bg-transparent text-[var(--accent)] hover:border-[var(--accent)] hover:bg-[var(--surface)]',
        ghost: 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-2)]',
        danger: 'bg-[var(--danger-ink)] text-[var(--accent-ink)] hover:brightness-110',
        success: 'bg-[var(--success-ink)] text-[var(--accent-ink)] hover:brightness-110',
        link: 'text-[var(--accent)] underline-offset-4 hover:underline',
      },
      size: {
        sm: 'h-8 px-3 text-[13px]',
        md: 'h-10 px-4 text-sm',
        lg: 'h-12 px-6 text-[15px]',
        icon: 'h-9 w-9',
        iconSm: 'h-7 w-7',
      },
      mono: { true: 'font-mono text-[12px] tracking-[0.08em] uppercase', false: '' },
    },
    defaultVariants: { variant: 'primary', size: 'md', mono: false },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, mono, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return <Comp ref={ref} className={cn(buttonVariants({ variant, size, mono }), className)} {...props} />;
  },
);
Button.displayName = 'Button';

export { buttonVariants };
