import { cva } from 'class-variance-authority';

export const buttonStyles = cva(
  `
  inline-flex items-center justify-center gap-2
  rounded-xl text-sm font-medium whitespace-nowrap
  transition-all duration-200 ease-out
  cursor-pointer select-none
  focus-visible:outline-none
  focus-visible:ring-2 focus-visible:ring-[var(--primary)]
  focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]
  active:scale-[0.97]
  disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100
  [&_svg]:shrink-0
  `,
  {
    variants: {
      variant: {
        primary:
          'bg-[var(--primary)] text-white shadow-sm shadow-[var(--primary)]/20 hover:bg-[var(--primary-hover)] hover:shadow-md hover:shadow-[var(--primary)]/30',
        secondary:
          'border border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)] hover:bg-[color-mix(in_srgb,var(--text-secondary)_10%,transparent)]',
        outline:
          'border border-[var(--border)] bg-transparent text-[var(--text-primary)] hover:bg-[color-mix(in_srgb,var(--primary)_8%,transparent)] hover:border-[var(--primary)]',
        ghost:
          'bg-transparent text-[var(--text-primary)] hover:bg-[color-mix(in_srgb,var(--text-secondary)_12%,transparent)]',
        danger:
          'bg-[var(--danger)] text-white shadow-sm hover:opacity-90',
      },
      size: {
        sm: 'h-8 px-3 text-xs',
        md: 'h-10 px-4 text-sm',
        lg: 'h-12 px-6 text-base',
        icon: 'h-10 w-10 p-0',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
);
