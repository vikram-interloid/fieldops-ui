'use client';

import { flexRender, Table } from '@tanstack/react-table';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/cn';

type DataTableBodyProps<T extends object> = {
    table: Table<T>;
    loading: boolean;
    emptyMessage: string;
    columnCount: number;
};

export function DataTableBody<T extends object>({
    table,
    loading,
    emptyMessage,
    columnCount,
}: DataTableBodyProps<T>) {
    const rows = table.getRowModel().rows;

    if (loading) {
        return (
            <tbody>
                {Array.from({ length: 6 }).map((_, i) => (
                    <tr key={i}>
                        {Array.from({ length: columnCount }).map((_, j) => (
                            <td key={j} className="px-4 py-4">
                                <Skeleton className="h-4 w-20" />
                            </td>
                        ))}
                    </tr>
                ))}
            </tbody>
        );
    }

    if (rows.length === 0) {
        return (
            <tbody>
                <tr>
                    <td
                        colSpan={columnCount}
                        className="px-4 py-12 text-center text-sm text-[var(--text-secondary)]"
                    >
                        {emptyMessage}
                    </td>
                </tr>
            </tbody>
        );
    }

    return (
        <tbody>
            {rows.map((row) => (
                <tr
                    key={row.id}
                    className={cn(
                        "transition-all duration-150 hover:-translate-y-px",
                        row.getIsSelected()
                            ? "shadow-md"
                            : "hover:shadow-sm"
                    )}
                >
                    {row.getVisibleCells().map((cell) => (
                        <td
                            key={cell.id}
                            className="
                                bg-[var(--surface)]
                                px-6
                                py-4
                                align-middle
                                first:rounded-l-xl
                                last:rounded-r-xl
                                border-y
                                border-[var(--border-subtle)]
                                first:border-l
                                last:border-r
                                hover:bg-[color-mix(in_srgb,var(--primary)_3%,white)]
                            "
                        >
                            {flexRender(
                                cell.column.columnDef.cell,
                                cell.getContext()
                            )}
                        </td>
                    ))}
                </tr>
            ))}
        </tbody>
    );
}
