'use client';

import { flexRender, Table } from '@tanstack/react-table';
import { cn } from '@/lib/cn';
import { DataTableEmptyState } from './empty-state';
import { DataTableLoadingState } from './loading-state';
import type { TableDensity, TableSelectionColor } from '../types';

type DataTableBodyProps<T extends object> = Readonly<{
    table: Table<T>;
    loading: boolean;
    emptyMessage: string;
    columnCount: number;
    density?: TableDensity;
    striped?: boolean;
    selectionColor?: TableSelectionColor;
    verticalLines?: boolean;
}>;

const DENSITY_BODY_CELL: Record<TableDensity, string> = {
    compact: 'px-3.5 py-2 text-xs',
    normal: 'px-4 py-2.5 text-sm',
    spacious: 'px-5 py-3.5 text-sm',
};

const SELECTION_STYLES: Record<TableSelectionColor, { row: string; firstCell: string }> = {
    primary: {
        row: 'bg-[color-mix(in_srgb,var(--primary)_9%,var(--surface))] dark:bg-[color-mix(in_srgb,var(--primary)_18%,var(--surface))] hover:bg-[color-mix(in_srgb,var(--primary)_13%,var(--surface))]',
        firstCell: 'shadow-[inset_3.5px_0_0_var(--primary)] bg-[color-mix(in_srgb,var(--primary)_14%,var(--surface))] dark:bg-[color-mix(in_srgb,var(--primary)_24%,var(--surface))]',
    },
    blue: {
        row: 'bg-blue-50/90 dark:bg-blue-950/40 hover:bg-blue-100/80 dark:hover:bg-blue-950/60',
        firstCell: 'shadow-[inset_3.5px_0_0_#3b82f6] bg-blue-100/90 dark:bg-blue-900/40',
    },
    indigo: {
        row: 'bg-indigo-50/90 dark:bg-indigo-950/40 hover:bg-indigo-100/80 dark:hover:bg-indigo-950/60',
        firstCell: 'shadow-[inset_3.5px_0_0_#6366f1] bg-indigo-100/90 dark:bg-indigo-900/40',
    },
    emerald: {
        row: 'bg-emerald-50/90 dark:bg-emerald-950/40 hover:bg-emerald-100/80 dark:hover:bg-emerald-950/60',
        firstCell: 'shadow-[inset_3.5px_0_0_#10b981] bg-emerald-100/90 dark:bg-emerald-900/40',
    },
    amber: {
        row: 'bg-amber-50/90 dark:bg-amber-950/40 hover:bg-amber-100/80 dark:hover:bg-amber-950/60',
        firstCell: 'shadow-[inset_3.5px_0_0_#f59e0b] bg-amber-100/90 dark:bg-amber-900/40',
    },
    neutral: {
        row: 'bg-slate-100/90 dark:bg-neutral-800/60 hover:bg-slate-200/80 dark:hover:bg-neutral-800/80',
        firstCell: 'shadow-[inset_3.5px_0_0_#64748b] bg-slate-200/90 dark:bg-neutral-700/60',
    },
};

export function DataTableBody<T extends object>({
    table,
    loading,
    emptyMessage,
    columnCount,
    density = 'compact',
    striped = true,
    selectionColor = 'primary',
    verticalLines = true,
}: DataTableBodyProps<T>) {
    const rows = table.getRowModel().rows;
    const selectionStyle = SELECTION_STYLES[selectionColor] ?? SELECTION_STYLES.primary;
    const densityCell = DENSITY_BODY_CELL[density] ?? DENSITY_BODY_CELL.compact;

    if (loading) {
        return <DataTableLoadingState columnCount={columnCount} verticalLines={verticalLines} />;
    }

    if (rows.length === 0) {
        return (
            <tbody>
                <tr>
                    <td colSpan={columnCount} className="p-0">
                        <DataTableEmptyState message={emptyMessage} />
                    </td>
                </tr>
            </tbody>
        );
    }

    return (
        <tbody className="divide-y divide-[var(--border-subtle)]">
            {rows.map((row, rowIndex) => {
                const isSelected = row.getIsSelected();
                const isEven = rowIndex % 2 === 0;

                const rowBg = isSelected
                    ? selectionStyle.row
                    : striped && !isEven
                        ? 'bg-[color-mix(in_srgb,var(--text-secondary)_6%,var(--surface))] dark:bg-[color-mix(in_srgb,var(--surface-secondary)_50%,var(--surface))] hover:bg-[var(--surface-hover)]'
                        : 'bg-[var(--surface)] hover:bg-[var(--surface-hover)]';

                return (
                    <tr
                        key={row.id}
                        onClick={row.getToggleSelectedHandler()}
                        className={cn(
                            'group cursor-pointer transition-colors duration-150',
                            rowBg
                        )}
                    >
                        {row.getVisibleCells().map((cell, cellIndex) => {
                            const isFirstCell = cellIndex === 0;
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
                                        densityCell,
                                        'align-middle text-[var(--text-primary)] leading-tight',
                                        'border-b border-[var(--border-subtle)]',
                                        verticalLines && 'border-r border-[var(--border-subtle)] dark:border-white/5 last:border-r-0',
                                        'transition-colors duration-150',
                                        isSelected && isFirstCell && selectionStyle.firstCell,
                                        meta?.align === 'center' && 'text-center',
                                        meta?.align === 'right' && 'text-right',
                                        (!meta?.align || meta.align === 'left') && 'text-left',

                                        meta?.sticky === 'left' &&
                                            'sticky left-0 z-10 bg-inherit shadow-[1px_0_0_0_var(--border-subtle)]',

                                        meta?.sticky === 'right' &&
                                            'sticky right-0 z-10 bg-inherit shadow-[-1px_0_0_0_var(--border-subtle)]'
                                    )}
                                >
                                    {meta?.align === 'center' || meta?.align === 'right' ? (
                                        <div
                                            className={cn(
                                                'flex w-full items-center',
                                                meta.align === 'center'
                                                    ? 'justify-center'
                                                    : 'justify-end',
                                            )}
                                        >
                                            {flexRender(
                                                cell.column.columnDef.cell,
                                                cell.getContext(),
                                            )}
                                        </div>
                                    ) : (
                                        flexRender(
                                            cell.column.columnDef.cell,
                                            cell.getContext(),
                                        )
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
