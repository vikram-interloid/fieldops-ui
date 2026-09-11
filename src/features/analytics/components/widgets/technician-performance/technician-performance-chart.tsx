'use client';

import { useMemo } from 'react';
import type { EChartsOption } from 'echarts';

import { Chart, getChartTheme } from '@/components/charts';

import type { TechnicianDatum } from './technician-performance.types';

type Props = Readonly<{
    data: TechnicianDatum[];
    height?: number;
}>;

/** Pure presentational horizontal bar of jobs per technician. */
export function TechnicianPerformanceChart({ data, height = 240 }: Props) {
    const option = useMemo<EChartsOption>(() => {
        const theme = getChartTheme();

        return {
            animationDuration: 600,
            grid: { top: 8, right: 16, bottom: 8, left: 52, containLabel: true },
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
                splitLine: { lineStyle: { color: theme.border } },
            },
            yAxis: {
                type: 'category',
                data: data.map((d) => d.name),
                axisLine: { show: false },
                axisTick: { show: false },
                axisLabel: { color: theme.text },
            },
            series: [
                {
                    type: 'bar',
                    data: data.map((d) => ({
                        value: d.value,
                        itemStyle: {
                            color: {
                                type: 'linear',
                                x: 0,
                                y: 0,
                                x2: 1,
                                y2: 0,
                                colorStops: [
                                    { offset: 0, color: theme.info },
                                    { offset: 1, color: theme.primary },
                                ],
                            },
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
