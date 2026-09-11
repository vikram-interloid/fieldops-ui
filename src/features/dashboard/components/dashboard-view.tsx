'use client';

import { useEffect, useState, useMemo, useRef } from 'react';
import {
    BarChart3,
    LayoutGrid,
    SlidersHorizontal,
    RefreshCw,
    Clock3
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import {
    AnalyticsKpisWidget,
    RevenueWidget,
    SlaTrendWidget,
    SlaGaugeWidget,
    ServiceTypeWidget,
    TechnicianPerformanceWidget,
    RegionalBreakdownWidget,
    RegionStatusWidget,
} from '@/features/analytics/components/widgets';
import { useWorkOrdersStore } from '@/store/work-orders-store';

import { DashboardFilterBar } from './dashboard-filter-bar';
import {
    defaultDashboardFilters,
    isFiltering,
    regionsFrom,
    type DashboardFilters,
} from './dashboard-filters';
import { DashboardOverview } from './dashboard-overview';
import { DashboardDownload } from './dashboard-download';
import { getWorkOrderMetrics } from '../analytics';

type DashboardMode = 'overview' | 'analytics';

const MODES: { value: DashboardMode; label: string; icon: typeof LayoutGrid }[] =
    [
        { value: 'overview', label: 'Overview', icon: LayoutGrid },
        { value: 'analytics', label: 'Analytics', icon: BarChart3 },
    ];

export function DashboardView() {
    const [mode, setMode] = useState<DashboardMode>('overview');
    const [filters, setFilters] =
        useState<DashboardFilters>(defaultDashboardFilters);
    const [filtersOpen, setFiltersOpen] = useState(true);

    const hydrated = useWorkOrdersStore((s) => s.hydrated);
    const fetch = useWorkOrdersStore((s) => s.fetch);
    const items = useWorkOrdersStore((s) => s.items);

    const metrics = useMemo(
        () => getWorkOrderMetrics(items),
        [items]
    );

    useEffect(() => {
        if (!hydrated) void fetch();
    }, [hydrated, fetch]);

    const regions = useMemo(() => regionsFrom(items), [items]);

    const lastUpdated = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
    });

    const handleRefresh = () => {
        void fetch();
    };

    const dashboardRef = useRef<HTMLDivElement>(null);

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2 py-2">
                <div className="flex flex-wrap itmes-center gap-3">
                    <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)] pl-2">
                        <Clock3 size={16} />
                        Last Updated
                        <span className="font-medium text-[var(--text-primary)]">
                            {lastUpdated}
                        </span>
                    </div>
                    <Button
                        variant='outline'
                        size="sm"
                        onClick={handleRefresh}
                        leftIcon={<RefreshCw size={15} />}
                    >
                        Refresh
                    </Button>

                </div>
                <div className="flex flex-wrap items-center gap-3">
                    <DashboardDownload
                        containerRef={dashboardRef}
                        title="FieldOps Dashboard"
                        fileName="fieldops-dashboard"
                    />
                    <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1">
                        {MODES.map((m) => {
                            const Icon = m.icon;
                            const active = mode === m.value;
                            return (
                                <button
                                    key={m.value}
                                    type="button"
                                    onClick={() => setMode(m.value)}
                                    className={cn(
                                        'flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors',
                                        active
                                            ? 'bg-[var(--primary)] text-white shadow-sm'
                                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                                    )}
                                >
                                    <Icon size={16} />
                                    {m.label}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            <div className="flex flex-col gap-4 lg:flex-row-reverse" ref={dashboardRef}>
                {filtersOpen ? (
                    <DashboardFilterBar
                        filters={filters}
                        onChange={setFilters}
                        onCollapse={() => setFiltersOpen(false)}
                        regions={regions}
                    />
                ) : (
                    <button
                        type="button"
                        onClick={() => setFiltersOpen(true)}
                        className="relative inline-flex items-center gap-2 self-start rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 py-2.5 text-sm font-medium text-[var(--text-secondary)] shadow-sm transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)] lg:flex-col lg:gap-3 lg:px-2.5 lg:py-4"
                    >
                        <SlidersHorizontal size={15} className={isFiltering(filters) ? 'text-[var(--primary)]' : ''} />
                        <span className="lg:[writing-mode:vertical-rl]">
                            Filters
                        </span>
                        {isFiltering(filters) && (
                            <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--primary)] text-[9px] font-bold text-white">
                                {filters.statuses.length + filters.priorities.length + filters.regions.length + (filters.search ? 1 : 0)}
                            </span>
                        )}
                    </button>
                )}

                <div className="min-w-0 flex-1 space-y-5">
                    {mode === 'overview' ? (
                        <DashboardOverview
                            filters={filters}
                            metrics={metrics}
                        />
                    ) : (
                        <>
                            <div data-widget="Key Metrics">
                                <AnalyticsKpisWidget filters={filters} />
                            </div>

                            {/* Headline health + revenue */}
                            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                                <div className="min-w-0 lg:col-span-1" data-widget="SLA Gauge">
                                    <SlaGaugeWidget filters={filters} />
                                </div>
                                <div className="min-w-0" data-widget="Revenue">
                                    <RevenueWidget filters={filters} />
                                </div>
                                <div className="min-w-0 lg:col-span-1" data-widget="Service Types">
                                    <ServiceTypeWidget filters={filters} />
                                </div>
                            </div>

                            {/* Trend + service mix */}
                            <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
                                <div className="min-w-0 lg:col-span-3" data-widget="SLA Trend">
                                    <SlaTrendWidget filters={filters} />
                                </div>
                                <div className="min-w-0 lg:col-span-2" data-widget="Technician Performance">
                                    <TechnicianPerformanceWidget filters={filters} />
                                </div>

                            </div>

                            {/* Team + region distribution */}
                            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">

                                <div className="min-w-0" data-widget="Regional Breakdown">
                                    <RegionalBreakdownWidget filters={filters} />
                                </div>
                                <div className="min-w-0" data-widget="Region Status">
                                    <RegionStatusWidget filters={filters} />
                                </div>
                            </div>

                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
