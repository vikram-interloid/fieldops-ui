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
    compact: 'px-3.5 py-2.5 text-xs sm:text-[13px] h-11',
    normal: 'px-4 py-3 text-[13px] sm:text-sm h-12.5',
    spacious: 'px-5 py-3.5 text-sm sm:text-[15px] h-14',
};

const HEADER_BG =
    'bg-[color-mix(in_srgb,var(--surface-container)_55%,var(--surface-muted))] dark:bg-[color-mix(in_srgb,var(--surface-container)_80%,#151718)]';

export function DataTableHeader<T extends object>({
    table,
    density = 'compact',
    verticalLines = true,
}: DataTableHeaderProps<T>) {
    return (
        <thead className={cn('sticky top-0 z-20', HEADER_BG)}>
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

                        const rawLabel = flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                        );

                        const label =
                            typeof rawLabel === 'string'
                                ? rawLabel
                                      .replace(/_/g, ' ')
                                      .replace(/([a-z])([A-Z])/g, '$1 $2')
                                      .replace(/\b([a-z])/g, (char) => char.toUpperCase())
                                : rawLabel;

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
                                                ? 'text-primary font-bold'
                                                : 'text-(--text-primary) hover:text-primary font-bold'
                                        )}
                                    >
                                        <span className="truncate">{label}</span>
                                        {sorted === 'asc' && (
                                            <ArrowUp className="h-3.5 w-3.5 shrink-0 text-primary animate-in fade-in zoom-in-75 duration-150" />
                                        )}
                                        {sorted === 'desc' && (
                                            <ArrowDown className="h-3.5 w-3.5 shrink-0 text-primary animate-in fade-in zoom-in-75 duration-150" />
                                        )}
                                        {!sorted && (
                                            <ArrowUpDown className="h-3.5 w-3.5 shrink-0 text-(--text-muted) opacity-0 group-hover/btn:opacity-80 transition-opacity duration-150" />
                                        )}
                                    </button>
                                    {filterable && (
                                        <ColumnFilter column={header.column} />
                                    )}
                                </div>
                            ) : (
                                <div className={justify}>
                                    <span className="font-bold text-(--text-primary) truncate">
                                        {label}
                                    </span>
                                    {filterable && (
                                        <ColumnFilter column={header.column} />
                                    )}
                                </div>
                            );
                        }

                        const canResize = header.column.getCanResize();
                        const isSelect = header.column.id === 'select';
                        return (
                            <th
                                key={header.id}
                                style={{
                                    width: isSelect ? 44 : header.getSize(),
                                    minWidth: isSelect ? 44 : meta?.minWidth,
                                    maxWidth: isSelect ? 44 : meta?.maxWidth,
                                }}
                                className={cn(
                                    'group/th relative overflow-hidden',
                                    isSelect
                                        ? 'w-11 min-w-11 max-w-11 px-0 text-center'
                                        : cn('max-w-0', DENSITY_HEADER_CELL[density] ?? DENSITY_HEADER_CELL.compact),
                                    HEADER_BG,
                                    'font-bold capitalize tracking-normal',
                                    'text-(--text-primary)',
                                    'whitespace-nowrap select-none',
                                    'border-b border-(--border)',
                                    verticalLines && 'border-r border-(--border)/60 dark:border-white/8 last:border-r-0',
                                    !isSelect && meta?.align === 'center' && 'text-center',
                                    !isSelect && meta?.align === 'right' && 'text-right',
                                    !isSelect && (!meta?.align || meta.align === 'left') && 'text-left',

                                    meta?.sticky === 'left' &&
                                        cn('sticky left-0 z-30 shadow-[2px_0_0_0_var(--border)]', HEADER_BG),

                                    meta?.sticky === 'right' &&
                                        cn('sticky right-0 z-30 shadow-[-2px_0_0_0_var(--border)]', HEADER_BG)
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
                                                'h-3/5 w-0.5 rounded-full bg-(--border) transition-colors',
                                                header.column.getIsResizing()
                                                    ? 'w-1 bg-primary'
                                                    : 'group-hover/th:bg-primary',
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
