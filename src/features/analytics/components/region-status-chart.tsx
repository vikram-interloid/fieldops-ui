'use client';

import {
    Bar,
    BarChart,
    CartesianGrid,
    Legend,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { Layers } from 'lucide-react';

import { Card } from '@/components/ui/card';
import {
    axisProps,
    gridProps,
    tooltipContentStyle,
    tooltipCursor,
} from '@/components/ui/chart/chart';
import { useMounted } from '@/hooks/use-mounted';
import { useWorkOrdersStore } from '@/store/work-orders-store';
import {
    WORK_ORDER_STATUSES,
    type WorkOrderStatus,
} from '@/features/work-orders/data/work-orders';
import { regionOf } from '@/features/dashboard/components/dashboard-filters';

const STATUS_COLOR: Record<WorkOrderStatus, string> = {
    Open: '#009797',
    'In Progress': '#f59e0b',
    Overdue: '#ef4444',
    Completed: '#22c55e',
};

type Datum = { region: string } & Record<WorkOrderStatus, number>;

/**
 * Region × status as a horizontal stacked bar chart — each region's bar is
 * split by work-order status, so composition and volume read at a glance.
 * Replaces the older dense matrix table.
 */
export function RegionStatusChart() {
    const mounted = useMounted();
    const items = useWorkOrdersStore((s) => s.items);

    const byRegion = new Map<string, Datum>();
    for (const order of items) {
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

    const total = (d: Datum) =>
        WORK_ORDER_STATUSES.reduce((sum, s) => sum + d[s], 0);
    // Busiest regions first; cap so the chart stays compact and readable.
    const data = Array.from(byRegion.values())
        .sort((a, b) => total(b) - total(a))
        .slice(0, 6);

    // Height scales with the number of regions so bars keep a comfortable size,
    // kept tight so the analytics page doesn't grow a long scroll.
    const chartHeight = Math.max(160, data.length * 30 + 44);

    return (
        <Card hover>
            <div className="space-y-4">
                <h3 className="flex items-center gap-2 text-lg font-semibold text-[var(--text-primary)]">
                    <Layers size={18} className="text-[var(--primary)]" />
                    Region × status breakdown
                </h3>

                <div style={{ height: chartHeight }}>
                    {mounted && data.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={data}
                                layout="vertical"
                                margin={{ left: 8, right: 16, top: 4 }}
                            >
                                <CartesianGrid {...gridProps} horizontal={false} />
                                <XAxis type="number" allowDecimals={false} {...axisProps} />
                                <YAxis
                                    type="category"
                                    dataKey="region"
                                    width={90}
                                    {...axisProps}
                                />
                                <Tooltip
                                    contentStyle={tooltipContentStyle}
                                    cursor={tooltipCursor}
                                />
                                <Legend
                                    wrapperStyle={{ fontSize: 12 }}
                                    iconType="circle"
                                />
                                {WORK_ORDER_STATUSES.map((status, i) => (
                                    <Bar
                                        key={status}
                                        dataKey={status}
                                        stackId="s"
                                        fill={STATUS_COLOR[status]}
                                        radius={
                                            i === WORK_ORDER_STATUSES.length - 1
                                                ? [0, 6, 6, 0]
                                                : [0, 0, 0, 0]
                                        }
                                    />
                                ))}
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        mounted && (
                            <div className="flex h-full items-center justify-center text-sm text-[var(--text-secondary)]">
                                No data yet.
                            </div>
                        )
                    )}
                </div>
            </div>
        </Card>
    );
}
