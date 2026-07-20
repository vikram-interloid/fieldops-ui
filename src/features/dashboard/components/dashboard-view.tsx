'use client';

import { useEffect, useState } from 'react';
import { BarChart3, LayoutGrid, SlidersHorizontal } from 'lucide-react';

import { cn } from '@/lib/cn';
import { AnalyticsKpis } from '@/features/analytics/components/analytics-kpis';
import { RevenueChart } from '@/features/analytics/components/revenue-chart';
import { SlaTrendChart } from '@/features/analytics/components/sla-trend-chart';
import { TechnicianPerformanceChart } from '@/features/analytics/components/technician-performance-chart';
import { RegionalBreakdown } from '@/features/analytics/components/regional-breakdown';
import { RegionStatusChart } from '@/features/analytics/components/region-status-chart';
import { useWorkOrdersStore } from '@/store/work-orders-store';

import { DashboardFilterBar } from './dashboard-filter-bar';
import {
    defaultDashboardFilters,
    isFiltering,
    regionsFrom,
    type DashboardFilters,
} from './dashboard-filters';
import { DashboardKpis } from './dashboard-kpis';
import { DashboardOverview } from './dashboard-overview';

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

    // The dashboard is data-driven; make sure work orders are loaded even when
    // the user lands here first.
    const hydrated = useWorkOrdersStore((s) => s.hydrated);
    const fetch = useWorkOrdersStore((s) => s.fetch);
    const items = useWorkOrdersStore((s) => s.items);
    useEffect(() => {
        if (!hydrated) void fetch();
    }, [hydrated, fetch]);

    const regions = regionsFrom(items);

    return (
        <div className="space-y-2">
            {/* Header row: view switcher, right-aligned. */}
            <div className="flex flex-wrap items-center justify-end gap-3 bg-amber-500">
                <div className="bg-green-400 ">Hi</div>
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

            <div className="flex flex-col gap-4 lg:flex-row-reverse">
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
                        className="relative inline-flex items-center gap-2 self-start rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 py-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] lg:flex-col lg:gap-3 lg:px-2 lg:py-3"
                    >
                        <SlidersHorizontal size={16} />
                        <span className="lg:[writing-mode:vertical-rl]">
                            Filters
                        </span>
                        {isFiltering(filters) && (
                            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[var(--primary)]" />
                        )}
                    </button>
                )}

                <div className="min-w-0 flex-1 space-y-5">
                    {mode === 'overview' ? (
                        <>
                            <DashboardKpis filters={filters} />
                            <DashboardOverview filters={filters} />
                        </>
                    ) : (
                        <>
                            <AnalyticsKpis />
                            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                                <div className="lg:col-span-2">
                                    <RevenueChart />
                                </div>
                                <div className="lg:col-span-1">
                                    <SlaTrendChart />
                                </div>
                                <div className="lg:col-span-1">
                                    <TechnicianPerformanceChart />
                                </div>
                                <div className="lg:col-span-2">
                                    <RegionalBreakdown />
                                </div>
                            </div>
                            <RegionStatusChart />
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
