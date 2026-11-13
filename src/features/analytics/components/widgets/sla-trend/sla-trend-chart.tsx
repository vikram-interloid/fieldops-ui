'use client';

import { useMemo } from 'react';
import type { EChartsOption } from 'echarts';

import { Chart, getChartTheme } from '@/components/charts';

import type { SlaTrendDatum } from './sla-trend.types';

type Props = Readonly<{
    data: SlaTrendDatum[];
}>;

/** Pure presentational area/line chart of monthly SLA compliance. */
export function SlaTrendChart({ data }: Props) {
    const option = useMemo<EChartsOption>(() => {
        const theme = getChartTheme();

        return {
            animationDuration: 600,
            grid: { top: 20, right: 16, bottom: 35, left: 48 },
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
                min: 0,
                max: 100,
                axisLine: { show: false },
                axisTick: { show: false },
                axisLabel: {
                    color: theme.text,
                    formatter: (v: number) => `${v}%`,
                },
                splitLine: { lineStyle: { color: theme.border } },
            },
            series: [
                {
                    type: 'line',
                    data: data.map((d) => d.value),
                    smooth: true,
                    showSymbol: true,
                    symbol: 'circle',
                    symbolSize: 8,
                    lineStyle: { width: 3, color: theme.success },
                    itemStyle: { color: theme.success },
                    areaStyle: {
                        color: {
                            type: 'linear',
                            x: 0,
                            y: 0,
                            x2: 0,
                            y2: 1,
                            colorStops: [
                                { offset: 0, color: `${theme.success}44` },
                                { offset: 1, color: `${theme.success}00` },
                            ],
                        },
                    },
                    markLine: {
                        silent: true,
                        symbol: 'none',
                        data: [
                            {
                                yAxis: 90,
                                lineStyle: {
                                    type: 'dashed',
                                    color: theme.warning,
                                    width: 1.5,
                                },
                                label: {
                                    formatter: 'Target 90%',
                                    position: 'insideEndTop',
                                    color: theme.textSecondary,
                                    fontSize: 11,
                                },
                            },
                        ],
                    },
                },
            ],
        };
    }, [data]);

    return <Chart option={option} height={240} notMerge />;
}
