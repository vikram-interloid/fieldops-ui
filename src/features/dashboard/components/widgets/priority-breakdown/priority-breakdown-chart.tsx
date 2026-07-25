'use client';

import { useMemo } from 'react';
import { EChartsOption } from 'echarts';

import { useMounted } from '@/hooks/use-mounted';

import { Chart, getChartTheme } from '@/components/charts';
import { PriorityChartData, PriorityName } from './priority-breakdown-types';


type Props = Readonly<{
    data: PriorityChartData[];
}>;

export function PriorityBreakdownChart({
    data,
}: Props) {
    const mounted = useMounted();
    const hasData = data.some((item) => item.value > 0);

    const option = useMemo<EChartsOption>(() => {
        const theme = getChartTheme();
        const PRIORITY_COLORS: Record<PriorityName, string> = {
            Low: theme.success,
            Medium: theme.info,
            High: theme.warning,
            Critical: theme.danger,
        };
        return {
            tooltip: {
                trigger: 'item',
            },

            legend: {
                bottom: 0,
                icon: 'circle',
                textStyle: {
                    color: theme.text,
                },
            },
            series: [
                {
                    type: 'pie',

                    radius: ['58%', '78%'],

                    center: ['50%', '45%'],
                    avoidLabelOverlap: true,
                    emphasis: {
                        disabled: true,
                    },

                    label: {
                        show: false,
                    },

                    labelLine: {
                        show: false,
                    },
                    data: data.map(item => ({
                        ...item,
                        iteStyle: {
                            color: PRIORITY_COLORS[item.name as keyof typeof PRIORITY_COLORS],
                        },
                    })),
                },
            ],
        };

    }, [data])

    return (
        <div className="space-y-4">
            <div className="h-[240px]">
                {mounted && hasData ? (
                    <Chart
                        option={option}
                        height={240} />
                ) : (
                    <div className="flex h-full items-center justify-center text-sm text-[var(--text-secondary)]">
                        No work orders match these filters.
                    </div>
                )}
            </div>
        </div>
    );
}
