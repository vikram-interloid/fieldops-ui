'use client';

import ReactEcharts, { type EChartsReactProps } from 'echarts-for-react';
import type { EChartsOption } from 'echarts-for-react';

type Props = Readonly<{
    option: EChartsOption;
    height?: number | string;
    className?: string;
    style?: React.CSSProperties;
    opts?: EChartsReactProps['opts'];
    notMerge?: boolean;
    lazyUpdate?: boolean;
}>;

export function Chart({
    option,
    height = 320,
    className,
    style,
    opts,
    notMerge = true,
    lazyUpdate,
}: Props) {
    return (
        <ReactEcharts
            option={option}
            opts={opts}
            notMerge={notMerge}
            lazyUpdate={lazyUpdate}
            className={className}
            style={{
                width: '100%',
                height,
                ...style,
            }}
        />
    );
}
