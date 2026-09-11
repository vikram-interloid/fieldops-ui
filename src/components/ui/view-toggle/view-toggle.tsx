'use client';

import type { LucideIcon } from 'lucide-react';

import { cn } from '@/lib/cn';

export type ViewToggleOption<T extends string> = {
    value: T;
    label: string;
    icon?: LucideIcon;
};

type Props<T extends string> = Readonly<{
    value: T;
    onChange: (value: T) => void;
    options: ViewToggleOption<T>[];
    className?: string;
}>;

/** Compact segmented control — e.g. Table / Map view switch. */
export function ViewToggle<T extends string>({
    value,
    onChange,
    options,
    className,
}: Props<T>) {
    return (
        <div
            className={cn(
                'inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-1',
                className,
            )}
            role="tablist"
        >
            {options.map((opt) => {
                const active = opt.value === value;
                const Icon = opt.icon;
                return (
                    <button
                        key={opt.value}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => onChange(opt.value)}
                        className={cn(
                            'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
                            active
                                ? 'bg-[var(--primary)] text-white shadow-sm'
                                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                        )}
                    >
                        {Icon && <Icon size={14} />}
                        {opt.label}
                    </button>
                );
            })}
        </div>
    );
}
