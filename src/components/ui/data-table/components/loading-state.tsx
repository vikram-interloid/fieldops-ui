'use client';

import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/cn';

interface DataTableLoadingStateProps {
    columnCount: number;
    rowCount?: number;
    verticalLines?: boolean;
}

const WIDTH_CLASSES = ['w-20', 'w-32', 'w-24', 'w-36', 'w-28', 'w-16'];

export function DataTableLoadingState({
    columnCount,
    rowCount = 6,
    verticalLines = true,
}: Readonly<DataTableLoadingStateProps>) {
    return (
        <tbody>
            {Array.from({ length: rowCount }).map((_, rowIndex) => (
                <tr
                    key={rowIndex}
                    className="border-b border-[var(--border-subtle)]"
                >
                    {Array.from({ length: columnCount }).map((_, colIndex) => {
                        const isFirst = colIndex === 0;
                        const widthClass =
                            WIDTH_CLASSES[(rowIndex + colIndex) % WIDTH_CLASSES.length];
                        return (
                            <td
                                key={colIndex}
                                className={cn(
                                    'px-4 py-3.5 align-middle',
                                    verticalLines && 'border-r border-[var(--border-subtle)] dark:border-white/5 last:border-r-0'
                                )}
                            >
                                {isFirst ? (
                                    <Skeleton className="h-5 w-5 rounded-md" />
                                ) : (
                                    <Skeleton className={cn('h-4 rounded-md', widthClass)} />
                                )}
                            </td>
                        );
                    })}
                </tr>
            ))}
        </tbody>
    );
}
