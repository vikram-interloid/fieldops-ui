'use client';

import { useState } from 'react';
import {
    PanelRightClose,
    RotateCcw,
    Search,
    SlidersHorizontal,
    ChevronDown,
    Check,
    Clock,
    Activity,
    AlertTriangle,
    MapPin,
    X,
} from 'lucide-react';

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

/* ─────────────────────────────────────────────────────────────────────────── */
/*  Types & helpers                                                            */
/* ─────────────────────────────────────────────────────────────────────────── */

type Props = Readonly<{
    filters: DashboardFilters;
    onChange: (next: DashboardFilters) => void;
    onCollapse: () => void;
    regions: string[];
}>;

function toggle<T>(list: T[], value: T): T[] {
    return list.includes(value)
        ? list.filter((v) => v !== value)
        : [...list, value];
}

/* ─────────────────────────────────────────────────────────────────────────── */
/*  Status / Priority color maps                                               */
/* ─────────────────────────────────────────────────────────────────────────── */

const STATUS_META: Record<
    string,
    { dot: string; activeBg: string; activeBorder: string; activeText: string }
> = {
    Open:          { dot: 'bg-[var(--chart-open)]', activeBg: 'bg-[color-mix(in_srgb,var(--chart-open)_16%,var(--surface))]', activeBorder: 'border-[color-mix(in_srgb,var(--chart-open)_55%,transparent)]', activeText: 'text-[var(--chart-open)]' },
    'In Progress': { dot: 'bg-[var(--warning)]',    activeBg: 'bg-[color-mix(in_srgb,var(--warning)_16%,var(--surface))]',    activeBorder: 'border-[color-mix(in_srgb,var(--warning)_55%,transparent)]',    activeText: 'text-[var(--warning)]' },
    Overdue:       { dot: 'bg-[var(--danger)]',     activeBg: 'bg-[color-mix(in_srgb,var(--danger)_16%,var(--surface))]',     activeBorder: 'border-[color-mix(in_srgb,var(--danger)_55%,transparent)]',     activeText: 'text-[var(--danger)]' },
    Completed:     { dot: 'bg-[var(--success)]',    activeBg: 'bg-[color-mix(in_srgb,var(--success)_16%,var(--surface))]',    activeBorder: 'border-[color-mix(in_srgb,var(--success)_55%,transparent)]',    activeText: 'text-[var(--success)]' },
};

const PRIORITY_META: Record<
    string,
    { dot: string; activeBg: string; activeBorder: string; activeText: string }
> = {
    Low:      { dot: 'bg-[var(--success)]',    activeBg: 'bg-[color-mix(in_srgb,var(--success)_16%,var(--surface))]',    activeBorder: 'border-[color-mix(in_srgb,var(--success)_55%,transparent)]',    activeText: 'text-[var(--success)]' },
    Medium:   { dot: 'bg-[var(--chart-open)]', activeBg: 'bg-[color-mix(in_srgb,var(--chart-open)_16%,var(--surface))]', activeBorder: 'border-[color-mix(in_srgb,var(--chart-open)_55%,transparent)]', activeText: 'text-[var(--chart-open)]' },
    High:     { dot: 'bg-[var(--warning)]',    activeBg: 'bg-[color-mix(in_srgb,var(--warning)_16%,var(--surface))]',    activeBorder: 'border-[color-mix(in_srgb,var(--warning)_55%,transparent)]',    activeText: 'text-[var(--warning)]' },
    Critical: { dot: 'bg-[var(--danger)]',     activeBg: 'bg-[color-mix(in_srgb,var(--danger)_16%,var(--surface))]',     activeBorder: 'border-[color-mix(in_srgb,var(--danger)_55%,transparent)]',     activeText: 'text-[var(--danger)]' },
};

/* ─────────────────────────────────────────────────────────────────────────── */
/*  Collapsible section                                                         */
/* ─────────────────────────────────────────────────────────────────────────── */

function FilterSection({
    label,
    icon: Icon,
    count,
    defaultOpen = true,
    children,
}: Readonly<{
    label: string;
    icon: React.ElementType;
    count?: number;
    defaultOpen?: boolean;
    children: React.ReactNode;
}>) {
    const [open, setOpen] = useState(defaultOpen);

    return (
        <div className="border-b border-[var(--border-subtle)] last:border-0">
            <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                className="flex w-full items-center justify-between gap-2 px-5 py-3 text-left"
            >
                <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                    <Icon size={13} />
                    {label}
                </span>
                <span className="flex items-center gap-2">
                    {!!count && (
                        <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--primary)] px-1 text-[10px] font-bold text-white">
                            {count}
                        </span>
                    )}
                    <ChevronDown
                        size={14}
                        className={cn(
                            'text-[var(--text-muted)] transition-transform duration-200',
                            open && 'rotate-180',
                        )}
                    />
                </span>
            </button>

            <div
                className={cn(
                    'overflow-hidden transition-all duration-200',
                    open ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0',
                )}
            >
                <div className="px-5 pb-4">{children}</div>
            </div>
        </div>
    );
}

/* ─────────────────────────────────────────────────────────────────────────── */
/*  Active filter chip (summary bar)                                           */
/* ─────────────────────────────────────────────────────────────────────────── */

function ActiveChip({
    label,
    onRemove,
}: Readonly<{
    label: string;
    onRemove: () => void;
}>) {
    return (
        <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-primary)]">
            {label}
            <button
                type="button"
                onClick={onRemove}
                className="ml-0.5 flex h-3 w-3 items-center justify-center rounded-full text-[var(--text-muted)] hover:text-[var(--danger)]"
                aria-label={`Remove ${label} filter`}
            >
                <X size={9} />
            </button>
        </span>
    );
}

/* ─────────────────────────────────────────────────────────────────────────── */
/*  Main component                                                              */
/* ─────────────────────────────────────────────────────────────────────────── */

export function DashboardFilterBar({
    filters,
    onChange,
    onCollapse,
    regions,
}: Props) {
    const dirty = isFiltering(filters);

    /* Build active chips */
    const chips: { label: string; onRemove: () => void }[] = [
        ...filters.statuses.map((s) => ({
            label: s,
            onRemove: () =>
                onChange({ ...filters, statuses: filters.statuses.filter((x) => x !== s) }),
        })),
        ...filters.priorities.map((p) => ({
            label: p,
            onRemove: () =>
                onChange({ ...filters, priorities: filters.priorities.filter((x) => x !== p) }),
        })),
        ...filters.regions.map((r) => ({
            label: r,
            onRemove: () =>
                onChange({ ...filters, regions: filters.regions.filter((x) => x !== r) }),
        })),
    ];

    return (
        <aside
            className={cn(
                'form-fields flex w-full shrink-0 flex-col overflow-hidden',
                'rounded-2xl border border-[var(--border-subtle)]',
                'bg-[var(--surface)] shadow-sm',
                'lg:w-72',
            )}
        >
            {/* ── Header ──────────────────────────────────────────────── */}
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-3.5">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                    <SlidersHorizontal size={15} className="text-[var(--primary)]" />
                    Filters
                    {dirty && (
                        <span className="ml-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--primary)] px-1 text-[10px] font-bold text-white">
                            {filters.statuses.length +
                                filters.priorities.length +
                                filters.regions.length +
                                (filters.search ? 1 : 0) +
                                (filters.range !== defaultDashboardFilters.range ? 1 : 0)}
                        </span>
                    )}
                </h3>
                <div className="flex items-center gap-1">
                    {dirty && (
                        <button
                            type="button"
                            onClick={() => onChange(defaultDashboardFilters)}
                            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--danger)]"
                        >
                            <RotateCcw size={12} />
                            Reset
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={onCollapse}
                        aria-label="Collapse filters"
                        className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
                    >
                        <PanelRightClose size={15} />
                    </button>
                </div>
            </div>

            {/* ── Active filter chips ──────────────────────────────────── */}
            {chips.length > 0 && (
                <div className="flex flex-wrap gap-1.5 border-b border-[var(--border-subtle)] px-5 py-3">
                    {chips.map((chip) => (
                        <ActiveChip
                            key={chip.label}
                            label={chip.label}
                            onRemove={chip.onRemove}
                        />
                    ))}
                </div>
            )}

            {/* ── Search ──────────────────────────────────────────────── */}
            <div className="px-5 py-4">
                <div className="relative">
                    <Search
                        size={14}
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
                    />
                    <Input
                        value={filters.search}
                        onChange={(e) =>
                            onChange({ ...filters, search: e.target.value })
                        }
                        placeholder="Order, customer, technician…"
                        className="pl-9 text-sm"
                    />
                    {filters.search && (
                        <button
                            type="button"
                            onClick={() => onChange({ ...filters, search: '' })}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                        >
                            <X size={13} />
                        </button>
                    )}
                </div>
            </div>

            {/* ── Time range ──────────────────────────────────────────── */}
            <FilterSection
                label="Time Range"
                icon={Clock}
                count={filters.range !== defaultDashboardFilters.range ? 1 : 0}
            >
                <div className="grid grid-cols-2 gap-1.5">
                    {DASHBOARD_RANGES.map((r) => {
                        const active = filters.range === r.value;
                        return (
                            <button
                                key={r.value}
                                type="button"
                                onClick={() =>
                                    onChange({ ...filters, range: r.value })
                                }
                                className={cn(
                                    'relative rounded-lg border px-3 py-2 text-left text-xs font-medium transition-all duration-150',
                                    active
                                        ? 'border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]'
                                        : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]',
                                )}
                            >
                                {active && (
                                    <span className="absolute right-2 top-2 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[var(--primary)]">
                                        <Check size={8} className="text-white" />
                                    </span>
                                )}
                                {r.label}
                            </button>
                        );
                    })}
                </div>
            </FilterSection>

            {/* ── Status ──────────────────────────────────────────────── */}
            <FilterSection
                label="Status"
                icon={Activity}
                count={filters.statuses.length}
            >
                <div className="space-y-1.5">
                    {WORK_ORDER_STATUSES.map((s) => {
                        const active = filters.statuses.includes(s);
                        const meta = STATUS_META[s];
                        return (
                            <button
                                key={s}
                                type="button"
                                onClick={() =>
                                    onChange({
                                        ...filters,
                                        statuses: toggle(filters.statuses, s),
                                    })
                                }
                                className={cn(
                                    'flex w-full items-center gap-2.5 rounded-lg border px-3 py-2 text-sm transition-all duration-150',
                                    active
                                        ? cn(meta.activeBg, meta.activeBorder, 'shadow-sm')
                                        : 'border-transparent hover:bg-[var(--surface-hover)]',
                                )}
                            >
                                <span
                                    className={cn(
                                        'h-2 w-2 shrink-0 rounded-full',
                                        meta.dot,
                                    )}
                                />
                                <span
                                    className={cn(
                                        'flex-1 text-left font-medium',
                                        active
                                            ? meta.activeText
                                            : 'text-[var(--text-secondary)]',
                                    )}
                                >
                                    {s}
                                </span>
                                {active && (
                                    <Check
                                        size={13}
                                        className={cn('shrink-0', meta.activeText)}
                                    />
                                )}
                            </button>
                        );
                    })}
                </div>
            </FilterSection>

            {/* ── Priority ────────────────────────────────────────────── */}
            <FilterSection
                label="Priority"
                icon={AlertTriangle}
                count={filters.priorities.length}
            >
                <div className="grid grid-cols-2 gap-1.5">
                    {WORK_ORDER_PRIORITIES.map((p) => {
                        const active = filters.priorities.includes(p);
                        const meta = PRIORITY_META[p];
                        return (
                            <button
                                key={p}
                                type="button"
                                onClick={() =>
                                    onChange({
                                        ...filters,
                                        priorities: toggle(filters.priorities, p),
                                    })
                                }
                                className={cn(
                                    'flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-all duration-150',
                                    active
                                        ? cn(
                                              meta.activeBg,
                                              meta.activeBorder,
                                              meta.activeText,
                                              'shadow-sm',
                                          )
                                        : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]',
                                )}
                            >
                                <span
                                    className={cn(
                                        'h-2 w-2 shrink-0 rounded-full',
                                        meta.dot,
                                    )}
                                />
                                {p}
                                {active && (
                                    <Check size={11} className="ml-auto shrink-0" />
                                )}
                            </button>
                        );
                    })}
                </div>
            </FilterSection>

            {/* ── Region ──────────────────────────────────────────────── */}
            {regions.length > 0 && (
                <FilterSection
                    label="Region"
                    icon={MapPin}
                    count={filters.regions.length}
                    defaultOpen={false}
                >
                    <div className="max-h-48 space-y-1 overflow-y-auto pr-1">
                        {regions.map((r) => {
                            const active = filters.regions.includes(r);
                            return (
                                <button
                                    key={r}
                                    type="button"
                                    onClick={() =>
                                        onChange({
                                            ...filters,
                                            regions: toggle(filters.regions, r),
                                        })
                                    }
                                    className={cn(
                                        'flex w-full items-center gap-2.5 rounded-lg border px-3 py-2 text-sm transition-all duration-150',
                                        active
                                            ? 'border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]'
                                            : 'border-transparent text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]',
                                    )}
                                >
                                    <MapPin size={12} className="shrink-0" />
                                    <span className="flex-1 truncate text-left font-medium">
                                        {r}
                                    </span>
                                    {active && (
                                        <Check size={13} className="shrink-0" />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </FilterSection>
            )}
        </aside>
    );
}
