'use client';

import { useMemo } from 'react';
import type { EChartsOption } from 'echarts';
import { MapPin } from 'lucide-react';

import { Card } from '@/components/ui/card';
import { Chart, getChartTheme } from '@/components/charts';
import { useMounted } from '@/hooks/use-mounted';
import { useWorkOrdersStore } from '@/store/work-orders-store';
import { regionOf } from '@/features/dashboard/components/dashboard-filters';

/** Work-order volume by region — a geographic-style distribution view. */
export function RegionalBreakdown() {
    const mounted = useMounted();
    const items = useWorkOrdersStore((s) => s.items);

    const counts = new Map<string, number>();
    for (const order of items) {
        const region = regionOf(order) ?? 'Unknown';
        counts.set(region, (counts.get(region) ?? 0) + 1);
    }
    const data = Array.from(counts, ([region, value]) => ({ region, value }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 8);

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
                valueFormatter: (v: unknown) => `${String(v)} orders`,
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
                    barWidth: '55%',
                    emphasis: { disabled: true },
                },
            ],
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [data]);

    return (
        <Card hover className="h-full">
            <div className="space-y-4">
                <h3 className="flex items-center gap-2 text-lg font-semibold text-[var(--text-primary)]">
                    <MapPin size={18} className="text-[var(--primary)]" />
                    Work orders by region
                </h3>

                <div className="h-[240px]">
                    {mounted && data.length > 0 ? (
                        <Chart option={option} height={240} />
                    ) : (
                        mounted && (
                            <div className="flex h-full items-center justify-center text-sm text-[var(--text-secondary)]">
                                No regional data yet.
                            </div>
                        )
                    )}
                </div>
            </div>
        </Card>
    );
}
