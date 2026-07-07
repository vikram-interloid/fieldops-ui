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
    { name: 'Arjun', value: 48 },
    { name: 'Priya', value: 41 },
    { name: 'Rahul', value: 53 },
    { name: 'Sneha', value: 37 },
    { name: 'Karan', value: 29 },
    { name: 'Meera', value: 44 },
];

export function TechnicianPerformanceChart() {
    const mounted = useMounted();
    return (
        <Card hover className="h-full">
            <div className="space-y-4">
                <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                    Jobs Completed by Technician
                </h3>

                <div className="h-[240px]">
                    {mounted && (
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data}>
                            <CartesianGrid {...gridProps} />
                            <XAxis dataKey="name" {...axisProps} />
                            <YAxis {...axisProps} />
                            <Tooltip
                                contentStyle={tooltipContentStyle}
                                cursor={tooltipCursor}
                            />

                            <Bar
                                dataKey="value"
                                fill="#14b8b8"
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
