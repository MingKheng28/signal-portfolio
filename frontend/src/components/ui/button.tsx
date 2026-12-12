'use client';

import { forwardRef } from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition-all duration-200 disabled:pointer-events-none disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] active:translate-y-px select-none',
  {
    variants: {
      variant: {
        primary:
          'bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--accent-strong)] shadow-[0_0_0_1px_var(--accent),0_10px_30px_-12px_var(--glow)] hover:shadow-[0_0_0_1px_var(--accent-strong),0_16px_40px_-12px_var(--glow)]',
        outline:
          'border border-[var(--line-strong)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)] hover:bg-[var(--surface-2)]',
        ghost: 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-2)]',
        danger: 'bg-[var(--danger)] text-white hover:brightness-110',
        success: 'bg-[var(--success)] text-[var(--accent-ink)] hover:brightness-110',
        link: 'text-[var(--accent)] underline-offset-4 hover:underline',
      },
      size: {
        sm: 'h-8 rounded-[6px] px-3 text-[13px]',
        md: 'h-10 rounded-[8px] px-4 text-sm',
        lg: 'h-12 rounded-[10px] px-6 text-[15px]',
        icon: 'h-9 w-9 rounded-[8px]',
        iconSm: 'h-7 w-7 rounded-[6px]',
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
