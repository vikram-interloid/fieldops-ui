'use client';

import { useMemo } from 'react';

import { DashboardSection } from '@/components/ui/panel/dashboard-section';
import { useMounted } from '@/hooks/use-mounted';
import { useWorkOrdersStore } from '@/store/work-orders-store';
import {
    matchesFilters,
    regionOf,
    type DashboardFilters,
} from '@/features/dashboard/components/dashboard-filters';

import { RegionalBreakdownChart } from './regional-breakdown-chart';
import type { RegionDatum } from './regional-breakdown.types';

type Props = Readonly<{
    filters?: DashboardFilters;
}>;

/** Work-order volume by region — a geographic-style distribution view. */
export function RegionalBreakdownWidget({ filters }: Props) {
    const mounted = useMounted();
    const items = useWorkOrdersStore((s) => s.items);

    const data = useMemo<RegionDatum[]>(() => {
        const filtered = filters ? items.filter((o) => matchesFilters(o, filters)) : items;

        const counts = new Map<string, number>();
        for (const order of filtered) {
            const region = regionOf(order) ?? 'Unknown';
            counts.set(region, (counts.get(region) ?? 0) + 1);
        }
        return Array.from(counts, ([region, value]) => ({ region, value }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 8);
    }, [items, filters]);

    return (
        <DashboardSection
            title="Work Orders by Region"
            subtitle="Volume across service regions"
        >
            <div className="h-[240px] overflow-y-auto pr-1">
                {mounted && data.length > 0 ? (
                    <div style={{ height: Math.max(240, data.length * 40 + 24) }}>
                        <RegionalBreakdownChart
                            data={data}
                            height={Math.max(240, data.length * 40 + 24)}
                        />
                    </div>
                ) : (
                    mounted && (
                        <div className="flex h-full items-center justify-center text-sm text-[var(--text-secondary)]">
                            No regional data matches filters.
                        </div>
                    )
                )}
            </div>
        </DashboardSection>
    );
}
