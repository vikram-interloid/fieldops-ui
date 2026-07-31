'use client';

import { useMemo } from 'react';
import type { EChartsOption } from 'echarts';

import { Card } from '@/components/ui/card';
import { Chart, getChartTheme } from '@/components/charts';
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

    const option = useMemo<EChartsOption>(() => {
        const theme = getChartTheme();

        return {
            animationDuration: 600,
            grid: {
                top: 20,
                right: 16,
                bottom: 35,
                left: 48,
            },
            tooltip: {
                trigger: 'axis',
                axisPointer: { type: 'shadow' },
            },
            xAxis: {
                type: 'category',
                data: data.map((d) => d.month),
                axisLine: { show: false },
                axisTick: { show: false },
                axisLabel: { color: theme.text },
            },
            yAxis: {
                type: 'value',
                axisLine: { show: false },
                axisTick: { show: false },
                axisLabel: {
                    color: theme.text,
                    formatter: (v: number) => `$${v}K`,
                },
                splitLine: {
                    lineStyle: { color: theme.border },
                },
            },
            series: [
                {
                    type: 'bar',
                    data: data.map((d) => d.value),
                    barWidth: '55%',
                    itemStyle: {
                        color: {
                            type: 'linear',
                            x: 0, y: 0, x2: 0, y2: 1,
                            colorStops: [
                                { offset: 0, color: theme.primary },
                                { offset: 1, color: theme.info },
                            ],
                        },
                        borderRadius: [8, 8, 0, 0],
                    },
                    emphasis: { disabled: true },
                },
            ],
        };
    }, []);

    return (
        <Card hover className="h-full">
            <div className="space-y-4">
                <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                    Revenue (in thousands)
                </h3>

                <div className="h-[240px]">
                    {mounted && <Chart option={option} height={240} />}
                </div>
            </div>
        </Card>
    );
}
