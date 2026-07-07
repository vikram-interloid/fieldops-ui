'use client';

import {
    Bar,
    BarChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

import { Card } from '@/components/ui/card';
import {
    axisProps,
    gridProps,
    tooltipContentStyle,
    tooltipCursor,
} from '@/components/ui/chart/chart';
import { useMounted } from '@/hooks/use-mounted';

const data = [
    { month: 'Jan', value: 320 },
    { month: 'Feb', value: 364 },
    { month: 'Mar', value: 298 },
    { month: 'Apr', value: 412 },
    { month: 'May', value: 458 },
    { month: 'Jun', value: 482 },
];

export function RevenueChart() {
    const mounted = useMounted();
    return (
        <Card hover className="h-full">
            <div className="space-y-4">
                <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                    Revenue (in thousands)
                </h3>

                <div className="h-[240px]">
                    {mounted && (
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data}>
                            <defs>
                                <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#14b8b8" />
                                    <stop offset="100%" stopColor="#009797" />
                                </linearGradient>
                            </defs>
                            <CartesianGrid {...gridProps} />
                            <XAxis dataKey="month" {...axisProps} />
                            <YAxis {...axisProps} />
                            <Tooltip
                                contentStyle={tooltipContentStyle}
                                cursor={tooltipCursor}
                            />

                            <Bar
                                dataKey="value"
                                fill="url(#revFill)"
                                radius={[6, 6, 0, 0]}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                    )}
                </div>
            </div>
        </Card>
    );
}
