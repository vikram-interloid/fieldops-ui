import type { CSSProperties, ReactNode } from 'react';

import { cn } from '@/lib/cn';

/** Reusable fluid-grid style for use on any container (e.g. animated wrappers). */
export function autoGridStyle(min = 260, gap = '1.25rem'): CSSProperties {
    return {
        display: 'grid',
        gap,
        gridTemplateColumns: `repeat(auto-fit, minmax(min(${min}px, 100%), 1fr))`,
    };
}

type AutoGridProps = Readonly<{
    children: ReactNode;
    /** Minimum column width before wrapping (px). */
    min?: number;
    /** Max columns to cap density on ultrawide / 4K. */
    maxColumns?: number;
    className?: string;
    style?: CSSProperties;
}>;

/**
 * Responsive grid that fills available width using auto-fit + minmax,
 * so it scales smoothly from mobile to 4K without fixed breakpoints.
 * `maxColumns` caps how dense it gets on very wide screens.
 */
export function AutoGrid({
    children,
    min = 260,
    maxColumns,
    className,
    style,
}: AutoGridProps) {
    const gridStyle: CSSProperties = {
        ...autoGridStyle(min),
        ...(maxColumns
            ? { maxWidth: `calc(${maxColumns} * (${min}px + 1.5rem))` }
            : null),
        ...style,
    };

    return (
        <div className={cn(className)} style={gridStyle}>
            {children}
        </div>
    );
}
