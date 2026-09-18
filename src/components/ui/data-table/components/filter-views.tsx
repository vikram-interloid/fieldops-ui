'use client';

import { useState } from 'react';
import { Check, Plus, X } from 'lucide-react';

import { cn } from '@/lib/cn';
import { useMounted } from '@/hooks/use-mounted';
import { useTableViewsStore, type SavedView } from '@/store/table-views-store';

const eq = (a: unknown, b: unknown) =>
    JSON.stringify(a) === JSON.stringify(b);

type FilterViewsProps = {
    /** Stable id for persisting custom views. */
    viewsKey: string;
    /** Built-in views shown first (not removable). */
    defaults: SavedView[];
    /** Current filter value the table is applying. */
    activeValue: unknown;
    /** The "no filter" value (used to decide if the current view is savable). */
    emptyValue: unknown;
    /** Apply a view's value to the table. */
    onApply: (value: unknown) => void;
};

/**
 * A row of filter-preset pills ("views"): built-in defaults plus user-saved
 * custom views. Clicking a pill applies its filters; "Save view" snapshots the
 * current filters as a new custom view.
 */
export function FilterViews({
    viewsKey,
    defaults,
    activeValue,
    emptyValue,
    onApply,
}: FilterViewsProps) {
    const mounted = useMounted();
    const custom = useTableViewsStore((s) => s.views[viewsKey]);
    const addView = useTableViewsStore((s) => s.add);
    const removeView = useTableViewsStore((s) => s.remove);

    const [naming, setNaming] = useState(false);
    const [name, setName] = useState('');

    // Custom views only exist client-side (persisted) — avoid SSR mismatch.
    const views: SavedView[] = [...defaults, ...(mounted ? (custom ?? []) : [])];

    const matchesExisting = views.some((v) => eq(v.value, activeValue));
    const isEmpty = eq(activeValue, emptyValue);
    const canSave = !isEmpty && !matchesExisting;

    const saveCurrent = () => {
        const label = name.trim();
        if (!label) return;
        addView(viewsKey, {
            id: `${viewsKey}-${label.toLowerCase().replace(/\s+/g, '-')}`,
            label,
            value: activeValue,
        });
        setName('');
        setNaming(false);
    };

    return (
        <div className="flex flex-wrap items-center gap-1.5">
            {views.map((view) => {
                const active = eq(view.value, activeValue);
                return (
                    <span key={view.id} className="group/pill relative">
                        <button
                            type="button"
                            onClick={() => onApply(view.value)}
                            className={cn(
                                'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-all duration-150',
                                active
                                    ? 'bg-[var(--primary)] text-white shadow-xs'
                                    : 'bg-[var(--surface-muted)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]',
                                view.custom && 'pr-6',
                            )}
                        >
                            {active && <Check size={12} strokeWidth={2.5} className="shrink-0" />}
                            <span>{view.label}</span>
                        </button>
                        {view.custom && (
                            <button
                                type="button"
                                aria-label={`Delete ${view.label} view`}
                                onClick={() => removeView(viewsKey, view.id)}
                                className={cn(
                                    'absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-0.5 transition-opacity',
                                    active
                                        ? 'text-white/80 hover:text-white'
                                        : 'text-[var(--text-secondary)] opacity-0 group-hover/pill:opacity-100 hover:text-[var(--danger)]',
                                )}
                            >
                                <X size={12} />
                            </button>
                        )}
                    </span>
                );
            })}

            {naming ? (
                <span className="inline-flex items-center gap-1">
                    <input
                        autoFocus
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') saveCurrent();
                            if (e.key === 'Escape') setNaming(false);
                        }}
                        placeholder="View name"
                        className="h-7 w-28 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--primary)]"
                    />
                    <button
                        type="button"
                        onClick={saveCurrent}
                        className="h-7 rounded-lg bg-[var(--primary)] px-2 text-xs font-medium text-white shadow-xs"
                    >
                        Save
                    </button>
                    <button
                        type="button"
                        onClick={() => setNaming(false)}
                        className="h-7 rounded-lg px-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                        Cancel
                    </button>
                </span>
            ) : (
                canSave && (
                    <button
                        type="button"
                        onClick={() => setNaming(true)}
                        className="inline-flex items-center gap-1 rounded-lg border border-dashed border-[var(--border)] bg-transparent px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] transition-all hover:border-[var(--primary)] hover:text-[var(--primary)] hover:bg-[var(--primary-soft)]"
                    >
                        <Plus size={12} />
                        Save view
                    </button>
                )
            )}
        </div>
    );
}
