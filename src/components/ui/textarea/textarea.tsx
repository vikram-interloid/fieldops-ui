import { forwardRef, type TextareaHTMLAttributes } from 'react';

import { cn } from '@/lib/cn';

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement>;

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
    function Textarea({ className, ...props }, ref) {
        return (
            <textarea
                ref={ref}
                className={cn(
                    `
                    flex min-h-[80px] w-full rounded-[var(--radius-lg)]
                    border border-[var(--field-border)]
                    bg-[var(--field)]
                    shadow-[0_1px_2px_rgba(16,24,40,0.06),0_4px_12px_-4px_rgba(16,24,40,0.12)]
                    px-3 py-2 text-sm text-[var(--text-primary)]
                    transition-all duration-200
                    placeholder:text-[var(--text-secondary)]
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

export default Textarea;
