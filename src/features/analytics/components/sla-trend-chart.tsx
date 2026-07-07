'use client';

import {
    CartesianGrid,
    Line,
    LineChart,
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
} from '@/components/ui/chart/chart';
import { useMounted } from '@/hooks/use-mounted';

const data = [
    { month: 'Jan', value: 91 },
    { month: 'Feb', value: 93 },
    { month: 'Mar', value: 90 },
    { month: 'Apr', value: 95 },
    { month: 'May', value: 94 },
    { month: 'Jun', value: 94 },
];

export function SlaTrendChart() {
    const mounted = useMounted();
    return (
        <Card hover className="h-full">
            <div className="space-y-4">
                <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                    SLA Compliance Trend
                </h3>

                <div className="h-[240px]">
                    {mounted && (
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={data}>
                            <CartesianGrid {...gridProps} />
                            <XAxis dataKey="month" {...axisProps} />
                            <YAxis domain={[80, 100]} {...axisProps} />
                            <Tooltip contentStyle={tooltipContentStyle} />

                            <Line
                                type="monotone"
                                dataKey="value"
                                stroke="#009797"
                                strokeWidth={3}
                                dot={{ r: 3, fill: '#009797' }}
                                activeDot={{ r: 5 }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                    )}
                </div>
            </div>
        </Card>
    );
}
