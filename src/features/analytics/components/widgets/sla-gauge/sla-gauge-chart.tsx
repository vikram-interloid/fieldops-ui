'use client';

import { useMemo } from 'react';
import type { EChartsOption } from 'echarts';

import { Chart, getChartTheme } from '@/components/charts';

import type { SlaGaugeData } from './sla-gauge.types';

type Props = SlaGaugeData;

/** Pure presentational radial gauge for a single compliance percentage. */
export function SlaGaugeChart({ compliance }: Props) {
    const option = useMemo<EChartsOption>(() => {
        const theme = getChartTheme();
        const color =
            compliance >= 90
                ? theme.success
                : compliance >= 75
                    ? theme.warning
                    : theme.danger;

        return {
            animationDuration: 800,
            series: [
                {
                    type: 'gauge',
                    startAngle: 210,
                    endAngle: -30,
                    min: 0,
                    max: 100,
                    radius: '92%',
                    center: ['50%', '58%'],
                    progress: {
                        show: true,
                        width: 16,
                        roundCap: true,
                        itemStyle: { color },
                    },
                    axisLine: {
                        lineStyle: { width: 16, color: [[1, theme.border]] },
                    },
                    pointer: { show: false },
                    axisTick: { show: false },
                    splitLine: { show: false },
                    axisLabel: { show: false },
                    anchor: { show: false },
                    title: {
                        show: true,
                        offsetCenter: [0, '32%'],
                        fontSize: 13,
                        color: theme.text,
                    },
                    detail: {
                        valueAnimation: true,
                        formatter: '{value}%',
                        color,
                        fontSize: 36,
                        fontWeight: 'bolder',
                        offsetCenter: [0, '2%'],
                    },
                    data: [{ value: compliance, name: 'Target 90%' }],
                },
            ],
        };
    }, [compliance]);

    return <Chart option={option} height={240} />;
}
