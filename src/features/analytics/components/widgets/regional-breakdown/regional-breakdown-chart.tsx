'use client';

import { useMemo } from 'react';
import type { EChartsOption } from 'echarts';

import { Chart, getChartTheme } from '@/components/charts';

import type { RegionDatum } from './regional-breakdown.types';

type Props = Readonly<{
    data: RegionDatum[];
    height?: number;
}>;

/** Pure presentational horizontal bar of work-order volume by region. */
export function RegionalBreakdownChart({ data, height = 240 }: Props) {
    const option = useMemo<EChartsOption>(() => {
        const theme = getChartTheme();

        const PALETTE = [
            theme.primary,
            theme.info,
            '#3b82f6',
            '#8b5cf6',
            theme.warning,
            theme.danger,
            theme.success,
            '#6366f1',
        ];

        return {
            animationDuration: 600,
            grid: { top: 8, right: 16, bottom: 8, left: 8, containLabel: true },
            tooltip: {
                trigger: 'axis',
                axisPointer: { type: 'shadow' },
                valueFormatter: (v: unknown) => `${String(v)} orders`,
            },
            xAxis: {
                type: 'value',
                axisLine: { show: false },
                axisTick: { show: false },
                axisLabel: { color: theme.text },
                splitLine: { lineStyle: { color: theme.border } },
            },
            yAxis: {
                type: 'category',
                data: [...data].reverse().map((d) => d.region),
                axisLine: { show: false },
                axisTick: { show: false },
                axisLabel: { color: theme.text },
            },
            series: [
                {
                    type: 'bar',
                    data: [...data].reverse().map((d, i) => ({
                        value: d.value,
                        itemStyle: {
                            color: PALETTE[i % PALETTE.length],
                            borderRadius: [0, 6, 6, 0],
                        },
                    })),
                    barWidth: 18,
                    emphasis: { disabled: true },
                },
            ],
        };
    }, [data]);

    return <Chart option={option} height={height} />;
}
