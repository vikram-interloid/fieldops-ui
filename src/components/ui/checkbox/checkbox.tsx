'use client';

import { Check, Minus } from 'lucide-react';

import { cn } from '@/lib/cn';

type CheckboxVariant = 'default' | 'header' | 'row';

type CheckboxProps = Readonly<{
    checked: boolean;
    indeterminate?: boolean;
    onCheckedChange: (checked: boolean) => void;
    ariaLabel?: string;
    variant?: CheckboxVariant;
}>;

export function Checkbox({
    checked,
    indeterminate = false,
    onCheckedChange,
    ariaLabel,
    variant = 'default',
}: CheckboxProps) {
    const filled = checked || indeterminate;

    return (
        <button
            type="button"
            role="checkbox"
            aria-checked={indeterminate ? 'mixed' : checked}
            aria-label={ariaLabel}
            onClick={(e) => {
                e.stopPropagation();
                onCheckedChange(!checked);
            }}
            className={cn(
                'flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all duration-150',

                // Background when NOT checked
                !filled && {
                    default:
                        'border-[var(--border)] bg-white hover:border-[var(--primary)]',

                    header:
                        'border-[var(--border)] bg-white hover:border-[var(--primary)]',

                    row:
                        'border-[var(--border)] bg-[var(--surface-secondary)] hover:border-[var(--primary)]',
                }[variant],

                // Background when checked
                filled &&
                    'border-[var(--primary)] bg-[var(--primary)] text-white',
            )}
        >
            {indeterminate ? (
                <Minus size={12} />
            ) : checked ? (
                <Check size={12} />
            ) : null}
        </button>
    );
}
