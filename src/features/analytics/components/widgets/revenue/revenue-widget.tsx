'use client';

import { useMemo } from 'react';

import { DashboardSection } from '@/components/ui/panel/dashboard-section';
import { useMounted } from '@/hooks/use-mounted';
import { useWorkOrdersStore } from '@/store/work-orders-store';
import {
    matchesFilters,
    type DashboardFilters,
} from '@/features/dashboard/components/dashboard-filters';

import { RevenueChart } from './revenue-chart';
import type { RevenueDatum } from './revenue.types';

type Props = Readonly<{
    filters?: DashboardFilters;
}>;

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const PRIORITY_BONUS = {
    Critical: 500,
    High: 300,
    Medium: 200,
    Low: 150,
} as const;

export function RevenueWidget({ filters }: Props) {
    const mounted = useMounted();
    const items = useWorkOrdersStore((s) => s.items);

    const data = useMemo<RevenueDatum[]>(() => {
        const filtered = filters ? items.filter((o) => matchesFilters(o, filters)) : items;

        const map = new Map<string, number>();
        for (const order of filtered) {
            const dateStr = order.createdAt || order.scheduledDate || order.due;
            if (!dateStr) continue;
            const date = new Date(dateStr);
            if (Number.isNaN(date.getTime())) continue;

            const monthLabel = MONTH_NAMES[date.getMonth()];
            const estHours = order.estimatedHours ?? 3;
            const priorityBonus = PRIORITY_BONUS[order.priority] ?? 150;
            const rev = (estHours * 120 + priorityBonus) / 1000;
            map.set(monthLabel, (map.get(monthLabel) ?? 0) + rev);
        }

        if (map.size === 0) {
            return MONTH_NAMES.slice(0, 6).map((m) => ({ month: m, value: 0 }));
        }

        return MONTH_NAMES.filter((m) => map.has(m)).map((m) => ({
            month: m,
            value: Number((map.get(m) ?? 0).toFixed(1)),
        }));
    }, [items, filters]);

    return (
        <DashboardSection
            title="Revenue"
            subtitle="Estimated monthly revenue (in thousands)"
        >
            <div className="h-[240px]">
                {mounted && <RevenueChart data={data} />}
            </div>
        </DashboardSection>
    );
}
