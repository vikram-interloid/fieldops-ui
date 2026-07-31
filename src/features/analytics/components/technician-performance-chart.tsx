'use client';

import { useMemo } from 'react';
import type { EChartsOption } from 'echarts';

import { Card } from '@/components/ui/card';
import { Chart, getChartTheme } from '@/components/charts';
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

    const option = useMemo<EChartsOption>(() => {
        const theme = getChartTheme();

        const sorted = [...data].sort((a, b) => a.value - b.value);

        return {
            animationDuration: 600,
            grid: {
                top: 8,
                right: 16,
                bottom: 8,
                left: 52,
                containLabel: true,
            },
            tooltip: {
                trigger: 'axis',
                axisPointer: { type: 'shadow' },
                valueFormatter: (v: unknown) => `${String(v)} jobs`,
            },
            xAxis: {
                type: 'value',
                axisLine: { show: false },
                axisTick: { show: false },
                axisLabel: { color: theme.text },
                splitLine: {
                    lineStyle: { color: theme.border },
                },
            },
            yAxis: {
                type: 'category',
                data: sorted.map((d) => d.name),
                axisLine: { show: false },
                axisTick: { show: false },
                axisLabel: { color: theme.text },
            },
            series: [
                {
                    type: 'bar',
                    data: sorted.map((d) => ({
                        value: d.value,
                        itemStyle: {
                            color: {
                                type: 'linear',
                                x: 0, y: 0, x2: 1, y2: 0,
                                colorStops: [
                                    { offset: 0, color: theme.info },
                                    { offset: 1, color: theme.primary },
                                ],
                            },
                            borderRadius: [0, 6, 6, 0],
                        },
                    })),
                    barWidth: '55%',
                    emphasis: { disabled: true },
                },
            ],
        };
    }, []);

    return (
        <Card hover className="h-full">
            <div className="space-y-4">
                <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                    Jobs Completed by Technician
                </h3>

                <div className="h-[240px]">
                    {mounted && <Chart option={option} height={240} />}
                </div>
            </div>
        </Card>
    );
}
