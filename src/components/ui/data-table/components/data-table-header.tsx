'use client';

import {
    flexRender,
    type Table,
} from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { cn } from '@/lib/cn';
import { ColumnFilter } from './column-filter';

type DataTableHeaderProps<T extends object> = Readonly<{
    table: Table<T>;
}>;

export function DataTableHeader<T extends object>({
    table,
}: DataTableHeaderProps<T>) {
    return (
        <thead className="sticky top-0 z-10 bg-surface">
            {table.getHeaderGroups().map((headerGroup) => (
                <tr
                    key={headerGroup.id}
                >
                    {headerGroup.headers.map((header) => {
                        const sortable = header.column.getCanSort();
                        const sorted = header.column.getIsSorted();

                        const meta = header.column.columnDef.meta;
                        const filterable =
                            !header.isPlaceholder && Boolean(meta?.filterVariant);

                        const justify = cn(
                            'flex w-full items-center gap-2',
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
                                // The filter trigger is a sibling of the sort
                                // button — never nested inside it — since a
                                // <button> may not contain another <button>.
                                <div className={justify}>
                                    <button
                                        type="button"
                                        onClick={header.column.getToggleSortingHandler()}
                                        className="flex min-w-0 items-center gap-2 cursor-pointer select-none hover:text-primary transition-colors"
                                    >
                                        <span className="truncate">{label}</span>
                                        {sorted === 'asc' && <ArrowUp className="h-4 w-4 shrink-0" />}
                                        {sorted === 'desc' && <ArrowDown className="h-4 w-4 shrink-0" />}
                                        {!sorted && (
                                            <ArrowUpDown className="h-4 w-4 shrink-0 opacity-40" />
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
                                    'bg-(--surface-container)',
                                    'px-6 py-2',
                                    'text-[14px] font-semibold uppercase tracking-wide',
                                    'text-(--text-secondary)',
                                    'whitespace-nowrap',
                                    meta?.align === 'center' && 'text-center',
                                    meta?.align === 'right' && 'text-right',
                                    (!meta?.align || meta.align === 'left') &&
                                    'text-left',

                                    meta?.sticky === 'left' &&
                                    'sticky left-0 z-20 bg-surface',

                                    meta?.sticky === 'right' &&
                                    'sticky right-0 z-20 bg-surface'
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
                                        style={{ cursor: 'ew-resize' }}
                                        className={cn(
                                            'absolute right-0 top-0 z-10 flex h-full w-3 touch-none select-none items-center justify-center',
                                            'opacity-0 transition-opacity group-hover/th:opacity-100',
                                            header.column.getIsResizing() && 'opacity-100',
                                        )}
                                    >
                                        <span
                                            className={cn(
                                                'h-1/2 w-px rounded bg-[var(--border)] transition-colors',
                                                header.column.getIsResizing()
                                                    ? 'bg-[var(--primary)]'
                                                    : 'group-hover/th:bg-[var(--text-secondary)]',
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
