'use client';

import { flexRender, Table } from '@tanstack/react-table';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/cn';

type DataTableBodyProps<T extends object> = Readonly<{
    table: Table<T>;
    loading: boolean;
    emptyMessage: string;
    columnCount: number;
}>;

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
        <tbody className="space-y-2">
            {rows.map((row, rowIndex) => {
                const isFirstRow = rowIndex === 0;
                const isLastRow = rowIndex === rows.length - 1;

                const isSelected = row.getIsSelected();

                return (
                    <tr
                        key={row.id}
                        onClick={row.getToggleSelectedHandler()}
                        className={cn(
                            "group transition-colors cursor-pointer",
                            "border-b border-(--border-subtle)",
                        )}
                    >
                        {row.getVisibleCells().map((cell, cellIndex, cells) => {
                            const isFirstCell = cellIndex === 0;
                            const isLastCell = cellIndex === cells.length - 1;

                            return (
                                <td
                                    key={cell.id}
                                    className={cn(
                                        isSelected
                                            ? "bg-(--surface-secondary)"
                                            : "bg-(--surface)",
                                        "px-6 py-4 align-middle",
                                        "group-hover:bg-(--surface-secondary)",
                                        "transition-colors",

                                        isFirstRow && isFirstCell && "rounded-tl-4xl",
                                        isFirstRow && isLastCell && "rounded-tr-4xl",
                                        isLastRow && isFirstCell && "rounded-bl-2xl",
                                        isLastRow && isLastCell && "rounded-br-2xl"
                                    )}
                                >
                                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                </td>
                            );
                        })}
                    </tr>
                );
            })}
        </tbody>
    );
}
