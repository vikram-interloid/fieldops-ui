'use client';

import { useMemo } from 'react';

import { DashboardSection } from '@/components/ui/panel/dashboard-section';
import { useMounted } from '@/hooks/use-mounted';
import { useWorkOrdersStore } from '@/store/work-orders-store';
import {
    matchesFilters,
    type DashboardFilters,
} from '@/features/dashboard/components/dashboard-filters';

import { SlaTrendChart } from './sla-trend-chart';
import type { SlaTrendDatum } from './sla-trend.types';

type Props = Readonly<{
    filters?: DashboardFilters;
}>;

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function SlaTrendWidget({ filters }: Props) {
    const mounted = useMounted();
    const items = useWorkOrdersStore((s) => s.items);

    const data = useMemo<SlaTrendDatum[]>(() => {
        const filtered = filters ? items.filter((o) => matchesFilters(o, filters)) : items;

        const totalMap = new Map<string, number>();
        const metMap = new Map<string, number>();

        for (const order of filtered) {
            const dateStr = order.createdAt || order.scheduledDate || order.due;
            if (!dateStr) continue;
            const date = new Date(dateStr);
            if (Number.isNaN(date.getTime())) continue;

            const monthLabel = MONTH_NAMES[date.getMonth()];
            totalMap.set(monthLabel, (totalMap.get(monthLabel) ?? 0) + 1);
            if (order.status !== 'Overdue') {
                metMap.set(monthLabel, (metMap.get(monthLabel) ?? 0) + 1);
            }
        }

        if (totalMap.size === 0) {
            return MONTH_NAMES.slice(0, 6).map((m) => ({ month: m, value: 100 }));
        }

        return MONTH_NAMES.filter((m) => totalMap.has(m)).map((m) => {
            const total = totalMap.get(m) ?? 0;
            const met = metMap.get(m) ?? 0;
            return { month: m, value: total > 0 ? Math.round((met / total) * 100) : 100 };
        });
    }, [items, filters]);

    return (
        <DashboardSection
            title="SLA Compliance Trend"
            subtitle="Monthly on-time performance"
        >
            <div className="h-[240px]">
                {mounted && <SlaTrendChart data={data} />}
            </div>
        </DashboardSection>
    );
}
