'use client';

import { useMemo } from 'react';
import type { EChartsOption } from 'echarts';

import { Card } from '@/components/ui/card';
import { Chart, getChartTheme } from '@/components/charts';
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
                valueFormatter: (v: unknown) => `${String(v)}%`,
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
                min: 80,
                max: 100,
                axisLine: { show: false },
                axisTick: { show: false },
                axisLabel: {
                    color: theme.text,
                    formatter: (v: number) => `${v}%`,
                },
                splitLine: {
                    lineStyle: { color: theme.border },
                },
            },
            series: [
                {
                    type: 'line',
                    data: data.map((d) => d.value),
                    smooth: true,
                    symbol: 'circle',
                    symbolSize: 8,
                    lineStyle: {
                        width: 3,
                        color: theme.success,
                    },
                    itemStyle: {
                        color: theme.success,
                    },
                    areaStyle: {
                        color: {
                            type: 'linear',
                            x: 0, y: 0, x2: 0, y2: 1,
                            colorStops: [
                                { offset: 0, color: `${theme.success}44` },
                                { offset: 1, color: `${theme.success}00` },
                            ],
                        },
                    },
                },
            ],
        };
    }, []);

    return (
        <Card hover className="h-full">
            <div className="space-y-4">
                <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                    SLA Compliance Trend
                </h3>

                <div className="h-[240px]">
                    {mounted && <Chart option={option} height={240} />}
                </div>
            </div>
        </Card>
    );
}
