'use client';

import { useMemo } from 'react';
import type { EChartsOption } from 'echarts';

import { Chart, getChartTheme } from '@/components/charts';

import type { SlaPerformanceData } from './sla-performance.types';

type Props = Readonly<{
    data: SlaPerformanceData;
}>;

export function SlaPerformanceChart({
    data,
}: Props) {

    const theme = getChartTheme();

    const option = useMemo<EChartsOption>(() => ({
        series: [
            {
                type: 'gauge',

                min: 0,
                max: 100,

                progress: {
                    show: true,
                    width: 12,
                    roundCap: true,
                },

                axisLine: {
                    lineStyle: {
                        color: [
                            [0.7, theme.danger],
                            [0.9, theme.warning],
                            [1, theme.success],
                        ],
                        width: 14,
                    },
                },

                splitNumber: 5,

                axisTick: {
                    distance: 0,
                },

                splitLine: {
                    distance: 0,
                },

                axisLabel: {
                    distance: -28,
                },

                pointer: {
                    show: true,
                },

                anchor: {
                    show: true,
                },

                detail: {
                    valueAnimation: true,
                    formatter: '{value}%',
                    fontSize: 30,
                    color: theme.text,
                    offsetCenter: [0, '60%'],
                },

                title: {
                    show: true,
                    offsetCenter: [0, '90%'],
                    color: theme.textSecondary,
                },

                data: [
                    {
                        value: data.percentage,
                        name: 'SLA',
                    },
                ],
            },
        ],
    }), [data, theme]);

    const SEGMENTS = [
        {
            key: 'met',
            label: 'Met',
            value: data.segments.find(s => s.key === 'met')?.value ?? 0,
            color: theme.success,
        },
        {
            key: 'onTrack',
            label: 'On Track',
            value: data.segments.find(s => s.key === 'onTrack')?.value ?? 0,
            color: theme.info,
        },
        {
            key: 'atRisk',
            label: 'At Risk',
            value: data.segments.find(s => s.key === 'atRisk')?.value ?? 0,
            color: theme.warning,
        },
        {
            key: 'breached',
            label: 'Breached',
            value: data.segments.find(s => s.key === 'breached')?.value ?? 0,
            color: theme.danger,
        },
        {
            key: 'paused',
            label: 'Paused',
            value: data.segments.find(s => s.key === 'paused')?.value ?? 0,
            color: theme.textSecondary,
        },
    ];

    return (
        <div className="grid grid-cols-[380px_1fr] items-center gap-6">
            <Chart
                option={option}
                height={220}
            />

            <div className="space-y-3">
                {SEGMENTS.map((segment) => (
                    <div
                        key={segment.key}
                        className="flex items-center justify-between"
                    >
                        <div className="flex items-center gap-2">
                            <span
                                className="h-3 w-3 rounded-full"
                                style={{
                                    backgroundColor: segment.color,
                                }}
                            />

                            <span className="text-sm text-[var(--text-secondary)]">
                                {segment.label}
                            </span>
                        </div>

                        <span className="font-semibold">
                            {segment.value}
                        </span>
                    </div>
                ))}

                <div className="mt-5 border-t pt-4">
                    <div className="flex justify-between text-sm">
                        <span className="text-[var(--text-secondary)]">
                            Target
                        </span>

                        <span className="font-semibold">
                            {data.target}%
                        </span>
                    </div>

                    <div className="mt-2 flex justify-between text-sm">
                        <span className="text-[var(--text-secondary)]">
                            Compliance
                        </span>

                        <span className="font-semibold">
                            {data.percentage}%
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}