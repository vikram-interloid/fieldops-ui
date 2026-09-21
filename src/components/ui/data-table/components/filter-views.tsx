'use client';

import { useEffect, useState } from 'react';
import { Check, ChevronDown, ListFilter, Plus, X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/cn';
import { useMounted } from '@/hooks/use-mounted';
import { useTableViewsStore, type SavedView } from '@/store/table-views-store';

function normalizeFilters(val: unknown): string {
    if (!Array.isArray(val)) return JSON.stringify(val ?? []);
    const sorted = [...val].sort((a, b) => {
        const idA = String(a?.id ?? '');
        const idB = String(b?.id ?? '');
        return idA.localeCompare(idB);
    });
    return JSON.stringify(sorted);
}

const eq = (a: unknown, b: unknown) =>
    normalizeFilters(a) === normalizeFilters(b);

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
 * Compact dropdown for table filter views. Displays the currently selected view
 * name in the trigger button to keep toolbar header neat and scalable.
 */
export function FilterViews({
    viewsKey,
    defaults,
    activeValue,
    emptyValue,
    onApply,
}: Readonly<FilterViewsProps>) {
    const mounted = useMounted();
    const custom = useTableViewsStore((s) => s.views[viewsKey]);
    const fetchViews = useTableViewsStore((s) => s.fetchViews);
    const addView = useTableViewsStore((s) => s.add);
    const removeView = useTableViewsStore((s) => s.remove);

    const [open, setOpen] = useState(false);
    const [naming, setNaming] = useState(false);
    const [name, setName] = useState('');

    useEffect(() => {
        if (mounted && viewsKey) {
            void fetchViews(viewsKey);
        }
    }, [mounted, viewsKey, fetchViews]);

    // Custom views only exist client-side (persisted) — avoid SSR mismatch.
    const views: SavedView[] = [...defaults, ...(mounted ? (custom ?? []) : [])];

    const activeView = views.find((v) => eq(v.value, activeValue));
    const isEmpty = eq(activeValue, emptyValue);
    const canSave = !isEmpty && !activeView;

    // Display label on the dropdown trigger button
    let displayLabel = 'Views';
    if (activeView) {
        displayLabel = activeView.label;
    } else if (!isEmpty) {
        displayLabel = 'Custom';
    }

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
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <button
                    type="button"
                    title={`View: ${displayLabel}`}
                    className={cn(
                        'group inline-flex h-8.5 max-w-44 sm:max-w-56 items-center justify-between gap-1.5 rounded-lg border border-(--border) bg-surface px-2.5 text-xs font-medium shadow-xs transition-colors hover:bg-(--surface-hover) cursor-pointer',
                        activeView && activeView.label !== 'All'
                            ? 'border-primary/40 bg-(--primary-soft)/30 text-primary'
                            : 'text-(--text-primary)',
                    )}
                >
                    <div className="flex items-center gap-1.5 min-w-0 overflow-hidden">
                        <ListFilter
                            size={14}
                            className="shrink-0 text-(--text-muted) group-hover:text-(--text-primary) transition-colors"
                        />
                        <span className="text-(--text-muted) font-normal shrink-0">View:</span>
                        <span className="font-semibold text-(--text-primary) truncate">
                            {displayLabel}
                        </span>
                    </div>
                    <ChevronDown
                        size={13}
                        className={cn(
                            'shrink-0 text-(--text-muted) transition-transform duration-150',
                            open && 'rotate-180',
                        )}
                    />
                </button>
            </PopoverTrigger>

            <PopoverContent
                align="start"
                className="w-64 rounded-xl border border-(--border) bg-surface p-2.5 shadow-lg"
            >
                <div className="flex items-center justify-between pb-2 mb-1 border-b border-(--border-subtle) px-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-(--text-secondary)">
                        Table Views
                    </p>
                    {activeView && (
                        <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
                            {activeView.label}
                        </span>
                    )}
                </div>

                <div className="space-y-0.5 max-h-64 overflow-y-auto pr-0.5">
                    {views.map((view) => {
                        const isActive = eq(view.value, activeValue);
                        return (
                            <div
                                key={view.id}
                                className={cn(
                                    'group/item flex items-center justify-between gap-1.5 rounded-lg px-2.5 py-1.5 text-xs transition-colors',
                                    isActive
                                        ? 'bg-primary text-white font-medium shadow-xs'
                                        : 'text-(--text-primary) hover:bg-(--surface-hover)',
                                )}
                            >
                                <button
                                    type="button"
                                    onClick={() => {
                                        onApply(view.value);
                                        setOpen(false);
                                    }}
                                    className="flex items-center gap-2 flex-1 text-left truncate min-w-0"
                                >
                                    <span className="truncate">{view.label}</span>
                                </button>

                                <div className="flex items-center gap-1 shrink-0">
                                    {isActive && (
                                        <Check size={13} strokeWidth={2.5} />
                                    )}
                                    {view.custom && (
                                        <button
                                            type="button"
                                            title={`Delete ${view.label} view`}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                removeView(viewsKey, view.id);
                                            }}
                                            className={cn(
                                                'rounded p-0.5 transition-colors',
                                                isActive
                                                    ? 'text-white/80 hover:text-white hover:bg-white/20'
                                                    : 'text-(--text-muted) hover:text-danger hover:bg-danger/10',
                                            )}
                                        >
                                            <X size={12} />
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>

                {canSave && (
                    <div className="mt-2 pt-2 border-t border-(--border-subtle) px-1">
                        {naming ? (
                            <div className="space-y-1.5">
                                <p className="text-[11px] font-medium text-(--text-secondary)">
                                    Save current filters
                                </p>
                                <div className="flex items-center gap-1.5">
                                    <input
                                        value={name}
                                        autoFocus
                                        onChange={(e) => setName(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') saveCurrent();
                                            if (e.key === 'Escape') setNaming(false);
                                        }}
                                        placeholder="View name..."
                                        className="h-7 w-full rounded-lg border border-(--border) bg-surface px-2 text-xs text-(--text-primary) outline-none focus:border-primary"
                                    />
                                    <Button
                                        size="sm"
                                        onClick={saveCurrent}
                                        className="h-7 px-2 text-xs shrink-0"
                                    >
                                        Save
                                    </Button>
                                    <button
                                        type="button"
                                        onClick={() => setNaming(false)}
                                        className="rounded p-1 text-(--text-muted) hover:text-(--text-primary)"
                                    >
                                        <X size={13} />
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setNaming(true)}
                                className="flex w-full items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-(--primary-soft)"
                            >
                                <Plus size={13} />
                                <span>Save current filters as view</span>
                            </button>
                        )}
                    </div>
                )}
            </PopoverContent>
        </Popover>
    );
}
