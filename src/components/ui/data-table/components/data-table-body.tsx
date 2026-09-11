'use client';

import { flexRender, Table } from '@tanstack/react-table';
import { Inbox } from 'lucide-react';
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
                    <td colSpan={columnCount} className="p-0">
                        <div className="relative flex min-h-[60vh] flex-col">
                            {/* Faded full-width placeholder rows that stretch to
                                fill the full height, so the empty view keeps the
                                table's shape behind the message. */}
                            <div
                                aria-hidden="true"
                                className="pointer-events-none flex flex-1 flex-col opacity-40"
                            >
                                {Array.from({ length: 8 }).map((_, rowIndex) => (
                                    <div
                                        key={rowIndex}
                                        className="flex flex-1 items-center border-b border-[var(--border-subtle)] px-6"
                                    >
                                        <Skeleton className="h-4 w-full rounded" />
                                    </div>
                                ))}
                            </div>

                            {/* Message overlay */}
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="flex flex-col items-center gap-2 rounded-2xl bg-[color-mix(in_srgb,var(--surface)_90%,transparent)] px-8 py-6 text-center backdrop-blur-sm">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--surface-secondary)] text-[var(--text-muted)]">
                                        <Inbox size={22} />
                                    </div>
                                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                                        {emptyMessage}
                                    </p>
                                    <p className="text-xs text-[var(--text-secondary)]">
                                        Try adjusting your filters or search.
                                    </p>
                                </div>
                            </div>
                        </div>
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
                        className="group cursor-pointer"
                    >
                        {row.getVisibleCells().map((cell, cellIndex, cells) => {
                            const isFirstCell = cellIndex === 0;
                            const isLastCell = cellIndex === cells.length - 1;

                            const meta = cell.column.columnDef.meta;

                            return (
                                <td
                                    key={cell.id}
                                    style={{
                                        width: cell.column.getSize(),
                                        minWidth: meta?.minWidth,
                                        maxWidth: meta?.maxWidth,
                                    }}
                                    className={cn(
                                        isSelected
                                            ? "bg-(--surface-tr)"
                                            : "bg-(--surface)",
                                        "px-6 py-3 align-middle",
                                        "group-hover:bg-(--surface-secondary)",
                                        "transition-colors",

                                        !isLastRow && "border-b border-(--border-subtle)",

                                        isFirstRow && isFirstCell && "rounded-tl-3xl",
                                        isFirstRow && isLastCell && "rounded-tr-3xl",
                                        isLastRow && isFirstCell && "rounded-bl-2xl",
                                        isLastRow && isLastCell && "rounded-br-2xl"
                                    )}
                                >
                                    {/* Mirror the header's flex alignment so centered/
                                        right columns (e.g. the checkbox) line up with
                                        their header cell. */}
                                    {meta?.align === 'center' || meta?.align === 'right' ? (
                                        <div
                                            className={cn(
                                                'flex w-full items-center',
                                                meta.align === 'center'
                                                    ? 'justify-center'
                                                    : 'justify-end',
                                            )}
                                        >
                                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                        </div>
                                    ) : (
                                        flexRender(cell.column.columnDef.cell, cell.getContext())
                                    )}
                                </td>
                            );
                        })}
                    </tr>
                );
            })}
        </tbody>
    );
}
