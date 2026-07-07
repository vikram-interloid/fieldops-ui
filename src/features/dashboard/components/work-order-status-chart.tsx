'use client';

import {
    Cell,
    Legend,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
} from 'recharts';

import { Card } from '@/components/ui/card';
import { tooltipContentStyle } from '@/components/ui/chart/chart';
import { useMounted } from '@/hooks/use-mounted';
import { WORK_ORDER_STATUSES } from '@/features/work-orders/data/work-orders';
import { useWorkOrdersStore } from '@/store/work-orders-store';

import type { DashboardFilters } from './dashboard-filters';
import { matchesFilters } from './dashboard-filters';

const STATUS_COLOR: Record<string, string> = {
    Open: '#009797',
    'In Progress': '#f59e0b',
    Overdue: '#ef4444',
    Completed: '#22c55e',
};

export function WorkOrderStatusChart({
    filters,
}: {
    filters: DashboardFilters;
}) {
    const mounted = useMounted();
    const orders = useWorkOrdersStore((s) => s.items);

    const filtered = orders.filter((o) => matchesFilters(o, filters));
    const data = WORK_ORDER_STATUSES.map((status) => ({
        name: status,
        value: filtered.filter((o) => o.status === status).length,
        color: STATUS_COLOR[status],
    })).filter((d) => d.value > 0);

    return (
        <Card hover className="h-full">
            <div className="space-y-6">
                <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                    Work Order Status
                </h3>

                <div className="h-[320px]">
                    {mounted && data.length > 0 && (
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={data}
                                    dataKey="value"
                                    nameKey="name"
                                    innerRadius={70}
                                    outerRadius={105}
                                    paddingAngle={3}
                                    stroke="none"
                                >
                                    {data.map((entry) => (
                                        <Cell
                                            key={entry.name}
                                            fill={entry.color}
                                        />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={tooltipContentStyle} />
                                <Legend
                                    iconType="circle"
                                    wrapperStyle={{ fontSize: '0.8rem' }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    )}
                    {mounted && data.length === 0 && (
                        <div className="flex h-full items-center justify-center text-sm text-[var(--text-secondary)]">
                            No work orders match these filters.
                        </div>
                    )}
                </div>
            </div>
        </Card>
    );
}
