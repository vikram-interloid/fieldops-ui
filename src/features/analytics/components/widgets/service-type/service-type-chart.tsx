'use client';

import { useMemo } from 'react';
import type { EChartsOption } from 'echarts';

import { Chart, getChartTheme } from '@/components/charts';
import { SERVICE_TYPES } from '@/features/work-orders/data/work-orders';

import type { ServiceTypeDatum } from './service-type.types';

type Props = Readonly<{
    data: ServiceTypeDatum[];
}>;

/** Pure presentational donut of work distribution by service type. */
export function ServiceTypeChart({ data }: Props) {
    const option = useMemo<EChartsOption>(() => {
        const theme = getChartTheme();

        const PALETTE = [
            theme.primary,
            theme.info,
            theme.warning,
            theme.success,
            theme.danger,
            '#8b5cf6',
        ];
        const colorFor = (name: string) => {
            const known = SERVICE_TYPES.indexOf(name as never);
            const idx = known >= 0 ? known : data.findIndex((d) => d.name === name);
            return PALETTE[idx % PALETTE.length];
        };

        return {
            animationDuration: 600,
            tooltip: {
                trigger: 'item',
                valueFormatter: (v: unknown) => `${String(v)} orders`,
            },
            legend: {
                bottom: 0,
                icon: 'circle',
                textStyle: { color: theme.text },
            },
            series: [
                {
                    type: 'pie',
                    radius: ['52%', '78%'],
                    center: ['50%', '44%'],
                    avoidLabelOverlap: true,
                    itemStyle: {
                        borderRadius: 6,
                        borderColor: theme.surface,
                        borderWidth: 2,
                    },
                    label: { show: false },
                    emphasis: {
                        label: {
                            show: true,
                            fontSize: 18,
                            fontWeight: 'bold',
                            color: theme.text,
                            formatter: '{b}\n{c}',
                        },
                    },
                    data: data.map((d) => ({
                        value: d.value,
                        name: d.name,
                        itemStyle: { color: colorFor(d.name) },
                    })),
                },
            ],
        };
    }, [data]);

    return <Chart option={option} height={240} />;
}
