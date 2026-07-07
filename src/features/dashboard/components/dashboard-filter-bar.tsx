'use client';

import { PanelRightClose, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';

import { Input } from '@/components/ui/input';
import { cn } from '@/lib/cn';
import {
    WORK_ORDER_PRIORITIES,
    WORK_ORDER_STATUSES,
} from '@/features/work-orders/data/work-orders';

import {
    DASHBOARD_RANGES,
    defaultDashboardFilters,
    isFiltering,
    type DashboardFilters,
} from './dashboard-filters';

type Props = {
    filters: DashboardFilters;
    onChange: (next: DashboardFilters) => void;
    onCollapse: () => void;
    regions: string[];
};

function Chip({
    active,
    onClick,
    children,
}: {
    active: boolean;
    onClick: () => void;
    children: React.ReactNode;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={cn(
                'rounded-lg px-2.5 py-1 text-xs font-medium transition-colors',
                active
                    ? 'bg-[var(--primary)] text-white'
                    : 'bg-[color-mix(in_srgb,var(--text-secondary)_10%,transparent)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
            )}
        >
            {children}
        </button>
    );
}

function toggle<T>(list: T[], value: T): T[] {
    return list.includes(value)
        ? list.filter((v) => v !== value)
        : [...list, value];
}

export function DashboardFilterBar({
    filters,
    onChange,
    onCollapse,
    regions,
}: Props) {
    const dirty = isFiltering(filters);

    return (
        <aside className="form-fields w-full shrink-0 space-y-6 rounded-2xl border border-[var(--border-subtle)] bg-[color-mix(in_srgb,var(--text-secondary)_5%,var(--surface))] p-5 lg:w-72">
            <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                    <SlidersHorizontal size={16} />
                    Filters
                </h3>
                <div className="flex items-center gap-2">
                    {dirty && (
                        <button
                            type="button"
                            onClick={() => onChange(defaultDashboardFilters)}
                            className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)] hover:text-[var(--primary)]"
                        >
                            <RotateCcw size={12} />
                            Reset
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={onCollapse}
                        aria-label="Collapse filters"
                        className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-secondary)] transition-colors hover:bg-[color-mix(in_srgb,var(--text-secondary)_12%,transparent)] hover:text-[var(--text-primary)]"
                    >
                        <PanelRightClose size={16} />
                    </button>
                </div>
            </div>

            {/* Search */}
            <div className="space-y-2">
                <label className="text-xs font-medium uppercase tracking-wide text-[var(--text-secondary)]">
                    Search
                </label>
                <div className="relative">
                    <Search
                        size={15}
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]"
                    />
                    <Input
                        value={filters.search}
                        onChange={(e) =>
                            onChange({ ...filters, search: e.target.value })
                        }
                        placeholder="Order, customer, tech…"
                        className="pl-9"
                    />
                </div>
            </div>

            {/* Time range */}
            <div className="space-y-2">
                <label className="text-xs font-medium uppercase tracking-wide text-[var(--text-secondary)]">
                    Time range
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                    {DASHBOARD_RANGES.map((r) => (
                        <Chip
                            key={r.value}
                            active={filters.range === r.value}
                            onClick={() =>
                                onChange({ ...filters, range: r.value })
                            }
                        >
                            {r.label}
                        </Chip>
                    ))}
                </div>
            </div>

            {/* Status */}
            <div className="space-y-2">
                <label className="text-xs font-medium uppercase tracking-wide text-[var(--text-secondary)]">
                    Status
                </label>
                <div className="flex flex-wrap gap-1.5">
                    {WORK_ORDER_STATUSES.map((s) => (
                        <Chip
                            key={s}
                            active={filters.statuses.includes(s)}
                            onClick={() =>
                                onChange({
                                    ...filters,
                                    statuses: toggle(filters.statuses, s),
                                })
                            }
                        >
                            {s}
                        </Chip>
                    ))}
                </div>
            </div>

            {/* Priority */}
            <div className="space-y-2">
                <label className="text-xs font-medium uppercase tracking-wide text-[var(--text-secondary)]">
                    Priority
                </label>
                <div className="flex flex-wrap gap-1.5">
                    {WORK_ORDER_PRIORITIES.map((p) => (
                        <Chip
                            key={p}
                            active={filters.priorities.includes(p)}
                            onClick={() =>
                                onChange({
                                    ...filters,
                                    priorities: toggle(filters.priorities, p),
                                })
                            }
                        >
                            {p}
                        </Chip>
                    ))}
                </div>
            </div>

            {/* Region */}
            {regions.length > 0 && (
                <div className="space-y-2">
                    <label className="text-xs font-medium uppercase tracking-wide text-[var(--text-secondary)]">
                        Region
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                        {regions.map((r) => (
                            <Chip
                                key={r}
                                active={filters.regions.includes(r)}
                                onClick={() =>
                                    onChange({
                                        ...filters,
                                        regions: toggle(filters.regions, r),
                                    })
                                }
                            >
                                {r}
                            </Chip>
                        ))}
                    </div>
                </div>
            )}
        </aside>
    );
}
