'use client';

import { useMemo } from 'react';
import type { EChartsOption } from 'echarts';
import { Layers } from 'lucide-react';

import { Card } from '@/components/ui/card';
import { Chart, getChartTheme } from '@/components/charts';
import { useMounted } from '@/hooks/use-mounted';
import { useWorkOrdersStore } from '@/store/work-orders-store';
import {
    WORK_ORDER_STATUSES,
    type WorkOrderStatus,
} from '@/features/work-orders/data/work-orders';
import { regionOf } from '@/features/dashboard/components/dashboard-filters';

type Datum = { region: string } & Record<WorkOrderStatus, number>;

/**
 * Region × status as a horizontal stacked bar chart — each region's bar is
 * split by work-order status, so composition and volume read at a glance.
 */
export function RegionStatusChart() {
    const mounted = useMounted();
    const items = useWorkOrdersStore((s) => s.items);

    const byRegion = new Map<string, Datum>();
    for (const order of items) {
        const region = regionOf(order) ?? 'Unknown';
        let row = byRegion.get(region);
        if (!row) {
            row = {
                region,
                ...(Object.fromEntries(
                    WORK_ORDER_STATUSES.map((s) => [s, 0]),
                ) as Record<WorkOrderStatus, number>),
            };
            byRegion.set(region, row);
        }
        row[order.status] += 1;
    }

    const total = (d: Datum) =>
        WORK_ORDER_STATUSES.reduce((sum, s) => sum + d[s], 0);

    const data = Array.from(byRegion.values())
        .sort((a, b) => total(b) - total(a))
        .slice(0, 6);

    const chartHeight = Math.max(160, data.length * 30 + 44);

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
            grid: {
                top: 8,
                right: 16,
                bottom: 8,
                left: 8,
                containLabel: true,
            },
            tooltip: {
                trigger: 'axis',
                axisPointer: { type: 'shadow' },
            },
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
                splitLine: {
                    lineStyle: { color: theme.border },
                },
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
                        idx === WORK_ORDER_STATUSES.length - 1
                            ? [0, 6, 6, 0]
                            : [0, 0, 0, 0],
                },
                emphasis: { disabled: true },
            })),
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [data]);

    return (
        <Card hover>
            <div className="space-y-4">
                <h3 className="flex items-center gap-2 text-lg font-semibold text-[var(--text-primary)]">
                    <Layers size={18} className="text-[var(--primary)]" />
                    Region × status breakdown
                </h3>

                <div style={{ height: chartHeight }}>
                    {mounted && data.length > 0 ? (
                        <Chart option={option} height={chartHeight} />
                    ) : (
                        mounted && (
                            <div className="flex h-full items-center justify-center text-sm text-[var(--text-secondary)]">
                                No data yet.
                            </div>
                        )
                    )}
                </div>
            </div>
        </Card>
    );
}
