'use client';

import { Inbox } from 'lucide-react';

interface DataTableEmptyStateProps {
    message?: string;
    description?: string;
}

export function DataTableEmptyState({
    message = 'No data available',
    description = 'Try adjusting your search query, clearing active filters, or switching views.',
}: Readonly<DataTableEmptyStateProps>) {
    return (
        <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
            <div className="mb-3.5 flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] text-[var(--text-muted)] shadow-xs">
                <Inbox size={22} className="stroke-[1.75]" />
            </div>
            <p className="text-sm font-semibold text-[var(--text-primary)]">
                {message}
            </p>
            {description && (
                <p className="mt-1 max-w-xs text-xs text-[var(--text-secondary)] leading-relaxed">
                    {description}
                </p>
            )}
        </div>
    );
}
