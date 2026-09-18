'use client';

import {
    flexRender,
    type Table,
} from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { cn } from '@/lib/cn';
import { ColumnFilter } from './column-filter';

import type { TableDensity } from '../types';

type DataTableHeaderProps<T extends object> = Readonly<{
    table: Table<T>;
    density?: TableDensity;
    verticalLines?: boolean;
}>;

const DENSITY_HEADER_CELL: Record<TableDensity, string> = {
    compact: 'px-3.5 py-3 text-[11px] h-10',
    normal: 'px-4 py-3.5 text-xs h-11.5',
    spacious: 'px-5 py-4 text-xs h-13',
};

export function DataTableHeader<T extends object>({
    table,
    density = 'compact',
    verticalLines = true,
}: DataTableHeaderProps<T>) {
    return (
        <thead className="sticky top-0 z-10 bg-[var(--surface-muted)]">
            {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                    {headerGroup.headers.map((header) => {
                        const sortable = header.column.getCanSort();
                        const sorted = header.column.getIsSorted();

                        const meta = header.column.columnDef.meta;
                        const filterable =
                            !header.isPlaceholder && Boolean(meta?.filterVariant);

                        const justify = cn(
                            'flex w-full items-center gap-1.5',
                            meta?.align === 'center' && 'justify-center',
                            meta?.align === 'right' && 'justify-end',
                            (!meta?.align || meta.align === 'left') && 'justify-start',
                        );

                        const label = flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                        );

                        let content: React.ReactNode = null;
                        if (!header.isPlaceholder) {
                            content = sortable ? (
                                <div className={justify}>
                                    <button
                                        type="button"
                                        onClick={header.column.getToggleSortingHandler()}
                                        className={cn(
                                            'group/btn flex min-w-0 items-center gap-1.5 cursor-pointer select-none transition-colors duration-150',
                                            sorted
                                                ? 'text-[var(--primary)] font-bold'
                                                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                                        )}
                                    >
                                        <span className="truncate">{label}</span>
                                        {sorted === 'asc' && (
                                            <ArrowUp className="h-3.5 w-3.5 shrink-0 text-[var(--primary)] animate-in fade-in zoom-in-75 duration-150" />
                                        )}
                                        {sorted === 'desc' && (
                                            <ArrowDown className="h-3.5 w-3.5 shrink-0 text-[var(--primary)] animate-in fade-in zoom-in-75 duration-150" />
                                        )}
                                        {!sorted && (
                                            <ArrowUpDown className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)] opacity-0 group-hover/btn:opacity-70 transition-opacity duration-150" />
                                        )}
                                    </button>
                                    {filterable && (
                                        <ColumnFilter column={header.column} />
                                    )}
                                </div>
                            ) : (
                                <div className={justify}>
                                    {label}
                                    {filterable && (
                                        <ColumnFilter column={header.column} />
                                    )}
                                </div>
                            );
                        }

                        const canResize = header.column.getCanResize();
                        return (
                            <th
                                key={header.id}
                                style={{
                                    width: header.getSize(),
                                    minWidth: meta?.minWidth,
                                    maxWidth: meta?.maxWidth,
                                }}
                                className={cn(
                                    'group/th relative',
                                    'bg-[var(--surface-muted)]',
                                    DENSITY_HEADER_CELL[density] ?? DENSITY_HEADER_CELL.compact,
                                    'font-semibold uppercase tracking-wider',
                                    'text-[var(--text-secondary)]',
                                    'whitespace-nowrap',
                                    'border-b border-[var(--border)]',
                                    verticalLines && 'border-r border-[var(--border-subtle)] dark:border-white/5 last:border-r-0',
                                    meta?.align === 'center' && 'text-center',
                                    meta?.align === 'right' && 'text-right',
                                    (!meta?.align || meta.align === 'left') && 'text-left',

                                    meta?.sticky === 'left' &&
                                        'sticky left-0 z-20 bg-[var(--surface-muted)] shadow-[1px_0_0_0_var(--border)]',

                                    meta?.sticky === 'right' &&
                                        'sticky right-0 z-20 bg-[var(--surface-muted)] shadow-[-1px_0_0_0_var(--border)]'
                                )}
                            >
                                {content}

                                {canResize && (
                                    <button
                                        type="button"
                                        aria-label="Resize column"
                                        onMouseDown={header.getResizeHandler()}
                                        onTouchStart={header.getResizeHandler()}
                                        onClick={(e) => e.stopPropagation()}
                                        style={{ cursor: 'col-resize' }}
                                        className={cn(
                                            'absolute right-0 top-0 z-10 flex h-full w-2 touch-none select-none items-center justify-center',
                                            'opacity-0 transition-opacity group-hover/th:opacity-100',
                                            header.column.getIsResizing() && 'opacity-100',
                                        )}
                                    >
                                        <span
                                            className={cn(
                                                'h-3/5 w-0.5 rounded-full bg-[var(--border)] transition-colors',
                                                header.column.getIsResizing()
                                                    ? 'w-1 bg-[var(--primary)]'
                                                    : 'group-hover/th:bg-[var(--primary)]',
                                            )}
                                        />
                                    </button>
                                )}
                            </th>
                        );
                    })}
                </tr>
            ))}
        </thead>
    );
}
