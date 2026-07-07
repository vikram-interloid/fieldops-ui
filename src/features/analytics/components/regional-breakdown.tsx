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
import { MapPin } from 'lucide-react';

import { Card } from '@/components/ui/card';
import {
    axisProps,
    gridProps,
    tooltipContentStyle,
    tooltipCursor,
} from '@/components/ui/chart/chart';
import { useMounted } from '@/hooks/use-mounted';
import { useWorkOrdersStore } from '@/store/work-orders-store';
import { regionOf } from '@/features/dashboard/components/dashboard-filters';

const PALETTE = [
    '#009797',
    '#14b8b8',
    '#3b82f6',
    '#8b5cf6',
    '#f59e0b',
    '#ef4444',
    '#10b981',
    '#6366f1',
];

/** Work-order volume by region — a geographic-style distribution view. */
export function RegionalBreakdown() {
    const mounted = useMounted();
    const items = useWorkOrdersStore((s) => s.items);

    const counts = new Map<string, number>();
    for (const order of items) {
        const region = regionOf(order) ?? 'Unknown';
        counts.set(region, (counts.get(region) ?? 0) + 1);
    }
    const data = Array.from(counts, ([region, value]) => ({ region, value }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 8);

    return (
        <Card hover className="h-full">
            <div className="space-y-4">
                <h3 className="flex items-center gap-2 text-lg font-semibold text-[var(--text-primary)]">
                    <MapPin size={18} className="text-[var(--primary)]" />
                    Work orders by region
                </h3>

                <div className="h-[240px]">
                    {mounted && data.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={data}
                                layout="vertical"
                                margin={{ left: 8, right: 16 }}
                            >
                                <CartesianGrid {...gridProps} horizontal={false} />
                                <XAxis type="number" {...axisProps} />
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
                                <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                                    {data.map((entry, i) => (
                                        <Cell
                                            key={entry.region}
                                            fill={PALETTE[i % PALETTE.length]}
                                        />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        mounted && (
                            <div className="flex h-full items-center justify-center text-sm text-[var(--text-secondary)]">
                                No regional data yet.
                            </div>
                        )
                    )}
                </div>
            </div>
        </Card>
    );
}
