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
    /** Callback to open Create View dialog for configuring filters */
    onOpenCreateDialog?: () => void;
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
    onOpenCreateDialog,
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
                        'group inline-flex h-8.5 sm:h-9 min-w-44 sm:min-w-56 max-w-72 items-center justify-between gap-2.5 rounded-lg border border-(--border) bg-surface px-3.5 py-1.5 text-xs sm:text-sm font-medium shadow-xs transition-all duration-150 hover:border-[color-mix(in_srgb,var(--primary)_30%,var(--border))] hover:bg-(--surface-hover) focus:outline-none focus:border-primary focus:ring-2 focus:ring-[color-mix(in_srgb,var(--primary)_25%,transparent)] cursor-pointer',
                        activeView && activeView.label !== 'All'
                            ? 'border-primary/40 bg-[color-mix(in_srgb,var(--primary)_8%,transparent)] text-primary font-semibold'
                            : 'text-(--text-primary)',
                    )}
                >
                    <div className="flex items-center gap-2 min-w-0 overflow-hidden">
                        <ListFilter
                            size={15}
                            className="shrink-0 text-(--text-muted) group-hover:text-(--text-primary) transition-colors"
                        />
                        <span className="text-(--text-muted) font-normal shrink-0 text-xs sm:text-sm">View:</span>
                        <span className="font-semibold text-(--text-primary) truncate text-xs sm:text-sm">
                            {displayLabel}
                        </span>
                    </div>
                    <ChevronDown
                        size={15}
                        className={cn(
                            'shrink-0 text-(--text-secondary) transition-transform duration-150',
                            open && 'rotate-180',
                        )}
                    />
                </button>
            </PopoverTrigger>

            <PopoverContent
                align="start"
                sideOffset={6}
                className="w-72 sm:w-80 rounded-xl border border-(--border) bg-surface p-1.5 shadow-xl"
            >
                <div className="flex items-center justify-between px-3 py-2 mb-1 border-b border-(--border-subtle)">
                    <p className="text-xs font-semibold uppercase tracking-wide text-(--text-secondary)">
                        Table Views
                    </p>
                    {activeView && (
                        <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                            {activeView.label}
                        </span>
                    )}
                </div>

                <div className="space-y-0.5 max-h-72 overflow-y-auto p-1">
                    {views.map((view) => {
                        const isActive = eq(view.value, activeValue);
                        return (
                            <div
                                key={view.id}
                                className={cn(
                                    'group/item relative flex cursor-pointer select-none items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm transition-colors',
                                    isActive
                                        ? 'bg-[color-mix(in_srgb,var(--primary)_10%,transparent)] text-primary font-medium'
                                        : 'text-(--text-primary) hover:bg-(--surface-hover)',
                                )}
                            >
                                <button
                                    type="button"
                                    onClick={() => {
                                        onApply(view.value);
                                        setOpen(false);
                                    }}
                                    className="flex items-center gap-2 flex-1 text-left truncate min-w-0 cursor-pointer"
                                >
                                    <span className="truncate">{view.label}</span>
                                </button>

                                <div className="flex items-center gap-1.5 shrink-0 ml-2">
                                    {isActive && (
                                        <Check
                                            size={16}
                                            className="text-primary shrink-0"
                                            strokeWidth={2.5}
                                        />
                                    )}
                                    {view.custom && (
                                        <button
                                            type="button"
                                            title={`Delete ${view.label} view`}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                removeView(viewsKey, view.id);
                                            }}
                                            className="rounded-md p-1 text-(--text-muted) hover:text-danger hover:bg-danger/10 transition-colors cursor-pointer"
                                        >
                                            <X size={14} />
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="mt-1 pt-1.5 border-t border-(--border-subtle) px-1 space-y-1">
                    {canSave && (
                        naming ? (
                            <div className="p-2 space-y-2 rounded-lg bg-(--surface-subtle)/50 border border-(--border)">
                                <p className="text-xs font-medium text-(--text-secondary)">
                                    Save current filters as view
                                </p>
                                <div className="flex items-center gap-2">
                                    <input
                                        value={name}
                                        autoFocus
                                        onChange={(e) => setName(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') saveCurrent();
                                            if (e.key === 'Escape') setNaming(false);
                                        }}
                                        placeholder="View name..."
                                        className="h-9 w-full rounded-lg border border-(--border) bg-surface px-3 text-sm text-(--text-primary) outline-none focus:border-primary"
                                    />
                                    <Button
                                        size="sm"
                                        onClick={saveCurrent}
                                        className="h-9 px-3 text-xs shrink-0"
                                    >
                                        Save
                                    </Button>
                                    <button
                                        type="button"
                                        onClick={() => setNaming(false)}
                                        className="rounded p-1.5 text-(--text-muted) hover:text-(--text-primary) cursor-pointer"
                                    >
                                        <X size={14} />
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setNaming(true)}
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-primary transition-colors hover:bg-[color-mix(in_srgb,var(--primary)_10%,transparent)] cursor-pointer"
                            >
                                <Plus size={15} />
                                <span>Save current filters</span>
                            </button>
                        )
                    )}
                    {onOpenCreateDialog && (
                        <button
                            type="button"
                            onClick={() => {
                                setOpen(false);
                                onOpenCreateDialog();
                            }}
                            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-(--text-primary) transition-colors hover:bg-(--surface-hover) cursor-pointer"
                        >
                            <Plus size={15} />
                            <span>New View (Configure Filters)</span>
                        </button>
                    )}
                </div>
            </PopoverContent>
        </Popover>
    );
}
