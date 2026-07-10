'use client';

import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { Flag } from 'lucide-react';

import { Card } from '@/components/ui/card';
import {
    axisProps,
    gridProps,
    tooltipContentStyle,
    tooltipCursor,
} from '@/components/ui/chart/chart';
import { useMounted } from '@/hooks/use-mounted';
import { WORK_ORDER_PRIORITIES } from '@/features/work-orders/data/work-orders';
import { useWorkOrdersStore } from '@/store/work-orders-store';

import type { DashboardFilters } from './dashboard-filters';
import { matchesFilters } from './dashboard-filters';

const PRIORITY_COLOR: Record<string, string> = {
    Low: '#22c55e',
    Medium: '#3b82f6',
    High: '#f59e0b',
    Critical: '#ef4444',
};

export function PriorityBreakdownChart({
    filters,
}: {
    filters: DashboardFilters;
}) {
    const mounted = useMounted();
    const orders = useWorkOrdersStore((s) => s.items);

    const filtered = orders.filter((o) => matchesFilters(o, filters));
    const data = WORK_ORDER_PRIORITIES.map((priority) => ({
        name: priority,
        value: filtered.filter((o) => o.priority === priority).length,
        color: PRIORITY_COLOR[priority] ?? '#009797',
    }));
    const hasData = data.some((d) => d.value > 0);

    return (
        <Card hover className="h-full">
            <div className="space-y-4">
                <h3 className="flex items-center gap-2 text-lg font-semibold text-[var(--text-primary)]">
                    <Flag size={18} className="text-[var(--primary)]" />
                    Priority Mix
                </h3>

                <div className="h-[240px]">
                    {mounted && hasData ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={data}
                                layout="vertical"
                                margin={{ left: 8, right: 16 }}
                            >
                                <CartesianGrid {...gridProps} horizontal={false} />
                                <XAxis type="number" allowDecimals={false} {...axisProps} />
                                <YAxis
                                    type="category"
                                    dataKey="name"
                                    width={70}
                                    {...axisProps}
                                />
                                <Tooltip
                                    contentStyle={tooltipContentStyle}
                                    cursor={tooltipCursor}
                                />
                                <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                                    {data.map((entry) => (
                                        <Cell key={entry.name} fill={entry.color} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        mounted && (
                            <div className="flex h-full items-center justify-center text-sm text-[var(--text-secondary)]">
                                No work orders match these filters.
                            </div>
                        )
                    )}
                </div>
            </div>
        </Card>
    );
}
