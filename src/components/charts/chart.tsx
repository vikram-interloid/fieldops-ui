'use client';

import ReactEcharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts-for-react';

type Props = Readonly<{
    option: EChartsOption;
    height?: number;
}>

export function Chart({
    option,
    height = 320,
}: Props) {
    return (
        <ReactEcharts
            option={option}
            style={{
                width: '100%',
                height,
            }}
        />
    );
}
