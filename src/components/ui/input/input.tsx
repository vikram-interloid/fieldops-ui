import { forwardRef, type InputHTMLAttributes } from 'react';

import { cn } from '@/lib/cn';

type InputProps = InputHTMLAttributes<HTMLInputElement>;

export const Input = forwardRef<HTMLInputElement, InputProps>(
    function Input({ className, ...props }, ref) {
        return (
            <input
                ref={ref}
                className={cn(
                    `
                    flex h-10 w-full rounded-[var(--radius-lg)]
                    border border-[var(--field-border)]
                    bg-[var(--field)]
                    shadow-[0_1px_2px_rgba(16,24,40,0.06),0_4px_12px_-4px_rgba(16,24,40,0.12)]
                    px-3 py-2 text-sm text-[var(--text-primary)]
                    transition-all duration-200
                    placeholder:text-[var(--text-secondary)]
                    hover:shadow-[0_2px_4px_rgba(16,24,40,0.08),0_8px_18px_-6px_rgba(16,24,40,0.18)]
                    focus-visible:outline-none
                    focus-visible:border-[var(--primary)]
                    focus-visible:ring-2
                    focus-visible:ring-[color-mix(in_srgb,var(--primary)_30%,transparent)]
                    disabled:cursor-not-allowed disabled:opacity-50
                    `,
                    className,
                )}
                {...props}
            />
        );
    },
);

export default Input;
