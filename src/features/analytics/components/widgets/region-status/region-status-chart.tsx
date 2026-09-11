'use client';

import { useMemo } from 'react';
import type { EChartsOption } from 'echarts';

import { Chart, getChartTheme } from '@/components/charts';
import {
    WORK_ORDER_STATUSES,
    type WorkOrderStatus,
} from '@/features/work-orders/data/work-orders';

import type { RegionStatusDatum } from './region-status.types';

type Props = Readonly<{
    data: RegionStatusDatum[];
    height: number;
}>;

/** Pure presentational horizontal stacked bar of region × status. */
export function RegionStatusChart({ data, height }: Props) {
    const option = useMemo<EChartsOption>(() => {
        const theme = getChartTheme();

        const STATUS_COLOR: Record<WorkOrderStatus, string> = {
            Open: theme.info,
            'In Progress': theme.warning,
            Overdue: theme.danger,
            Completed: theme.success,
        };

        const regions = [...data].reverse().map((d) => d.region);

        return {
            animationDuration: 600,
            grid: { top: 8, right: 16, bottom: 8, left: 8, containLabel: true },
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            legend: {
                bottom: 0,
                icon: 'circle',
                textStyle: { color: theme.text },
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
                data: regions,
                axisLine: { show: false },
                axisTick: { show: false },
                axisLabel: { color: theme.text },
            },
            series: WORK_ORDER_STATUSES.map((status, idx) => ({
                name: status,
                type: 'bar' as const,
                stack: 'total',
                data: [...data].reverse().map((d) => d[status]),
                itemStyle: {
                    color: STATUS_COLOR[status],
                    borderRadius:
                        idx === WORK_ORDER_STATUSES.length - 1 ? [0, 6, 6, 0] : [0, 0, 0, 0],
                },
                emphasis: { disabled: true },
            })),
        };
    }, [data]);

    return <Chart option={option} height={height} />;
}
