'use client';

import { useMemo } from 'react';
import type { EChartsOption } from 'echarts';

import { Chart, getChartTheme } from '@/components/charts';
import type { WorkOrderStatusChartData } from './work-order-status.types';
import { useMounted } from '@/hooks/use-mounted';

type Props = Readonly<{
    data: WorkOrderStatusChartData[];
}>;

export function WorkOrderStatusChart({ data }: Props) {

    const option = useMemo<EChartsOption>(() => {
        const theme = getChartTheme();
        const STATUS_COLORS = {
            Open: theme.info,
            'In Progress': theme.warning,
            Overdue: theme.danger,
            Completed: theme.success,
        } as const;

        return {
            animationDuration: 600,
            axisLine: {
                lineStyle: {
                    width: 12,
                    color: [
                        [0.70, theme.danger],
                        [0.90, theme.warning],
                        [1, theme.success],
                    ],
                },
            },

            grid: {
                top: 20,
                right: 20,
                bottom: 35,
                left: 35,
            },
            tooltip: {
                trigger: 'item',
            },
            xAxis: {
                type: 'category',
                data: data.map(item => item.value),
                axisLine: {
                    show: false,
                },
                axisTick: {
                    show: false,
                },
                axisLabel: {
                    color: theme.text,
                }
            },
            yAxis: {
                type: 'value',
                minInterval: 1,
                axisLine: {
                    show: false,
                },
                axisTick: {
                    show: false,
                },

                axisLabel: {
                    color: theme.text,
                },
                splitLine: {
                    lineStyle: {
                        color: theme.border,
                    },
                },
            },
            series: [
                {
                    type: 'bar',
                    data: data.map(item => ({
                        ...item,
                        itemStyle: {
                            color: STATUS_COLORS[item.name],
                            borderRadius: [8, 8, 0, 0],
                        },
                    })),
                    barWidth: 60,
                    emphasis: {
                        disabled: true,
                    },
                },
            ],
        };
    }, [data]);

    return <Chart option={option} />;
}
