'use client';

import { useMemo } from 'react';
import type { EChartsOption } from 'echarts';

import { Chart, getChartTheme } from '@/components/charts';

import type { RevenueDatum } from './revenue.types';

type Props = Readonly<{
    data: RevenueDatum[];
}>;

/** Pure presentational bar chart of monthly revenue. */
export function RevenueChart({ data }: Props) {
    const option = useMemo<EChartsOption>(() => {
        const theme = getChartTheme();

        return {
            animationDuration: 600,
            grid: { top: 20, right: 16, bottom: 35, left: 48 },
            tooltip: {
                trigger: 'axis',
                axisPointer: { type: 'shadow' },
                valueFormatter: (v: unknown) => `$${v}K`,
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
                splitLine: { lineStyle: { color: theme.border } },
            },
            series: [
                {
                    type: 'bar',
                    data: data.map((d) => d.value),
                    barWidth: '55%',
                    itemStyle: {
                        color: {
                            type: 'linear',
                            x: 0,
                            y: 0,
                            x2: 0,
                            y2: 1,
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
    }, [data]);

    return <Chart option={option} height={240} />;
}
