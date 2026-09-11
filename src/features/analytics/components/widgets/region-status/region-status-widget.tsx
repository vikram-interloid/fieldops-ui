'use client';

import { useMemo } from 'react';

import { DashboardSection } from '@/components/ui/panel/dashboard-section';
import { useMounted } from '@/hooks/use-mounted';
import { useWorkOrdersStore } from '@/store/work-orders-store';
import {
    WORK_ORDER_STATUSES,
    type WorkOrderStatus,
} from '@/features/work-orders/data/work-orders';
import {
    matchesFilters,
    regionOf,
    type DashboardFilters,
} from '@/features/dashboard/components/dashboard-filters';

import { RegionStatusChart } from './region-status-chart';
import type { RegionStatusDatum } from './region-status.types';

type Props = Readonly<{
    filters?: DashboardFilters;
}>;

/**
 * Region × status as a horizontal stacked bar chart — each region's bar is
 * split by work-order status, so composition and volume read at a glance.
 */
export function RegionStatusWidget({ filters }: Props) {
    const mounted = useMounted();
    const items = useWorkOrdersStore((s) => s.items);

    const data = useMemo<RegionStatusDatum[]>(() => {
        const filtered = filters ? items.filter((o) => matchesFilters(o, filters)) : items;

        const byRegion = new Map<string, RegionStatusDatum>();
        for (const order of filtered) {
            const region = regionOf(order) ?? 'Unknown';
            let row = byRegion.get(region);
            if (!row) {
                row = {
                    region,
                    ...(Object.fromEntries(
                        WORK_ORDER_STATUSES.map((s) => [s, 0]),
                    ) as Record<WorkOrderStatus, number>),
                };
                byRegion.set(region, row);
            }
            row[order.status] += 1;
        }

        const total = (d: RegionStatusDatum) =>
            WORK_ORDER_STATUSES.reduce((sum, s) => sum + d[s], 0);

        return Array.from(byRegion.values())
            .sort((a, b) => total(b) - total(a))
            .slice(0, 6);
    }, [items, filters]);

    const chartHeight = Math.max(160, data.length * 46 + 48);
    const visibleHeight = Math.min(chartHeight, 340);

    return (
        <DashboardSection
            title="Region × Status Breakdown"
            subtitle="Composition of work orders per region"
        >
            <div className="overflow-y-auto pr-1" style={{ height: visibleHeight }}>
                {mounted && data.length > 0 ? (
                    <div style={{ height: chartHeight }}>
                        <RegionStatusChart data={data} height={chartHeight} />
                    </div>
                ) : (
                    mounted && (
                        <div className="flex h-full items-center justify-center text-sm text-[var(--text-secondary)]">
                            No region data matches filters.
                        </div>
                    )
                )}
            </div>
        </DashboardSection>
    );
}
