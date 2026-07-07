'use client';

import { Check, Minus } from 'lucide-react';

import { cn } from '@/lib/cn';

type CheckboxProps = Readonly<{
    checked: boolean;
    indeterminate?: boolean;
    onCheckedChange: (checked: boolean) => void;
    ariaLabel?: string;
}>;

export function Checkbox({
    checked,
    indeterminate = false,
    onCheckedChange,
    ariaLabel,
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
                'flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors',
                filled
                    ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                    : 'border-[var(--border)] hover:border-[var(--primary)]',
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
