'use client';

import { useEffect, useState, useMemo } from 'react';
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
    serviceTypesFrom,
    type DashboardFilters,
} from './dashboard-filters';
import { DashboardOverview } from './dashboard-overview';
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
    const serviceTypes = useMemo(() => serviceTypesFrom(items), [items]);

    const lastUpdated = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
    });

    const handleRefresh = () => {
        void fetch();
    };

    return (
        <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-(--border) bg-surface px-2 py-2">
                <div className="flex flex-wrap itmes-center gap-3">
                    <div className="flex items-center gap-2 text-sm text-(--text-secondary) pl-2">
                        <Clock3 size={16} />
                        Last Updated
                        <span className="font-medium text-(--text-primary)">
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
                    <div className="inline-flex rounded-xl border border-(--border) bg-surface p-1">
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
                                            ? 'bg-primary text-white shadow-sm'
                                            : 'text-(--text-secondary) hover:text-(--text-primary)',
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

            <div className="flex flex-col gap-3 lg:flex-row-reverse">
                {filtersOpen ? (
                    <DashboardFilterBar
                        filters={filters}
                        onChange={setFilters}
                        onCollapse={() => setFiltersOpen(false)}
                        regions={regions}
                        serviceTypes={serviceTypes}
                        workOrders={items}
                    />
                ) : (
                    <button
                        type="button"
                        onClick={() => setFiltersOpen(true)}
                        className="relative inline-flex items-center gap-2 self-start rounded-2xl border-0 bg-(--surface-secondary) px-3 py-3 text-sm font-medium text-(--text-secondary) shadow-md transition-all hover:bg-(--surface-hover) hover:text-primary lg:flex-col lg:gap-3 lg:px-3 lg:py-5"
                    >
                        <SlidersHorizontal size={16} className={isFiltering(filters) ? 'text-primary' : ''} />
                        <span className="lg:[writing-mode:vertical-rl]">
                            Filters
                        </span>
                        {isFiltering(filters) && (
                            <span className="absolute -right-1 -top-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white shadow-sm">
                                {filters.statuses.length +
                                    filters.priorities.length +
                                    filters.regions.length +
                                    (filters.serviceTypes?.length ?? 0) +
                                    (filters.search ? 1 : 0) +
                                    (filters.range !== defaultDashboardFilters.range ? 1 : 0)}
                            </span>
                        )}
                    </button>
                )}

                <div className="min-w-0 flex-1 space-y-3">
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
                            <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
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
                            <div className="grid grid-cols-1 gap-3 lg:grid-cols-5">
                                <div className="min-w-0 lg:col-span-3" data-widget="SLA Trend">
                                    <SlaTrendWidget filters={filters} />
                                </div>
                                <div className="min-w-0 lg:col-span-2" data-widget="Technician Performance">
                                    <TechnicianPerformanceWidget filters={filters} />
                                </div>

                            </div>

                            {/* Team + region distribution */}
                            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">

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
