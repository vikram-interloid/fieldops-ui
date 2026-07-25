'use client';

import { cn } from '@/lib/cn';

import type { NeedsAttentionItem as Item } from './needs-attention-widget.types';

type Props = Readonly<{
    item: Item;
}>;

export function NeedsAttentionItem({ item }: Props) {
    const Icon = item.icon;

    return (
        <div
            className={cn(
                'flex items-center justify-between rounded-lg border p-4',
                item.severity === 'danger' &&
                'border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/30',

                item.severity === 'warning' &&
                'border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/30',

                item.severity === 'info' &&
                'border-blue-200 bg-blue-50 dark:border-blue-900 dark:bg-blue-950/30',
            )}
        >
            <div className="flex items-center gap-3">
                <div
                    className={cn(
                        'flex h-10 w-10 items-center justify-center rounded-lg',

                        item.severity === 'danger' &&
                        'bg-red-100 text-red-600',

                        item.severity === 'warning' &&
                        'bg-amber-100 text-amber-600',

                        item.severity === 'info' &&
                        'bg-blue-100 text-blue-600',
                    )}
                >
                    <Icon className="size-5" />
                </div>

                <div className="min-w-0 flex-1">
                    <p className="font-semibold text-[var(--text-primary)]">
                        {item.title}
                    </p>

                    <p className="text-sm text-[var(--text-secondary)]">
                        {item.description}
                    </p>
                </div>
            </div>

            <div
                className={cn(
                    'flex h-10 min-w-10 items-center justify-center rounded-full px-3 text-lg font-bold',

                    item.severity === 'danger' &&
                    'bg-red-100 text-red-700',

                    item.severity === 'warning' &&
                    'bg-amber-100 text-amber-700',

                    item.severity === 'info' &&
                    'bg-blue-100 text-blue-700',
                )}
            >
                {item.value}
            </div>
        </div>
    );
}
