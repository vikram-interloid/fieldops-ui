import { ArrowRight } from 'lucide-react';

import type { FieldChange } from '@/lib/diff';

export function ChangesReview({ changes }: { changes: FieldChange[] }) {
    return (
        <div className="space-y-3">
            <p className="text-sm text-[var(--text-secondary)]">
                You’re about to update{' '}
                <span className="font-medium text-[var(--text-primary)]">
                    {changes.length}{' '}
                    {changes.length === 1 ? 'field' : 'fields'}
                </span>
                . Review the changes before confirming.
            </p>

            <div className="divide-y divide-[var(--border)] overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border)]">
                {changes.map((change) => (
                    <div
                        key={change.key}
                        className="grid grid-cols-[120px_1fr] gap-3 px-4 py-3 text-sm"
                    >
                        <span className="font-medium text-[var(--text-primary)]">
                            {change.label}
                        </span>
                        <div className="flex flex-wrap items-center gap-2 text-[var(--text-secondary)]">
                            <span className="rounded-md bg-[color-mix(in_srgb,var(--danger)_12%,transparent)] px-2 py-0.5 text-[var(--danger)] line-through decoration-1">
                                {change.from}
                            </span>
                            <ArrowRight
                                size={13}
                                className="text-[var(--text-secondary)]"
                            />
                            <span className="rounded-md bg-[color-mix(in_srgb,var(--success)_14%,transparent)] px-2 py-0.5 font-medium text-[var(--success)]">
                                {change.to}
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
