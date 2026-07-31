'use client';

import {
    flexRender,
    type Table,
} from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { cn } from '@/lib/cn';

type DataTableHeaderProps<T extends object> = Readonly<{
    table: Table<T>;
}>;

export function DataTableHeader<T extends object>({
    table,
}: DataTableHeaderProps<T>) {
    return (
        <thead className="sticky top-0 z-10 bg-(--surface-primary)">
            {table.getHeaderGroups().map((headerGroup) => (
                <tr
                    key={headerGroup.id}
                >
                    {headerGroup.headers.map((header) => {
                        const sortable = header.column.getCanSort();
                        const sorted = header.column.getIsSorted();

                        const meta = header.column.columnDef.meta;
                        console.log("meta", meta);
                        return (
                            <th
                                key={header.id}
                                style={{
                                    minWidth: meta?.minWidth,
                                    maxWidth: meta?.maxWidth,
                                }}
                                className={cn(
                                    'bg-(--surface-secondary)',
                                    'px-6 py-3',
                                    'text-xs font-semibold uppercase tracking-wide',
                                    'text-(--text-secondary)',
                                    'whitespace-nowrap',
                                    meta?.align === 'center' && 'text-center',
                                    meta?.align === 'right' && 'text-right',
                                    (!meta?.align || meta.align === 'left') &&
                                    'text-left',

                                    meta?.sticky === 'left' &&
                                    'sticky left-0 z-20 bg-(--surface-secondary)',

                                    meta?.sticky === 'right' &&
                                    'sticky right-0 z-20 bg-(--surface-secondary)'
                                )}
                            >
                                {header.isPlaceholder ? null : sortable ? (
                                    <button
                                        type="button"
                                        onClick={header.column.getToggleSortingHandler()}
                                        className={cn(
                                            'flex w-full items-center gap-2',

                                            meta?.align === 'center' &&
                                            'justify-center',

                                            meta?.align === 'right' &&
                                            'justify-end',

                                            (!meta?.align || meta.align === 'left') &&
                                            'justify-start',

                                            'cursor-pointer select-none hover:text-[var(--primary)] transition-colors'
                                        )}
                                    >
                                        <span className="truncate">
                                            {flexRender(
                                                header.column.columnDef.header,
                                                header.getContext()
                                            )}
                                        </span>
                                        {sorted === 'asc' && (
                                            <ArrowUp className="h-4 w-4" />
                                        )}
                                        {sorted === 'desc' && (
                                            <ArrowDown className="h-4 w-4" />
                                        )}
                                        {!sorted && (
                                            <ArrowUpDown className="h-4 w-4 opacity-40" />
                                        )}
                                    </button>
                                ) : (
                                    <div
                                        className={cn(
                                            'flex w-full items-center gap-2',
                                            meta?.align === 'center' && 'justify-center',
                                            meta?.align === 'right' && 'justify-end',
                                            (!meta?.align || meta.align === 'left') && 'justify-start'
                                        )}
                                    >
                                        {flexRender(
                                            header.column.columnDef.header,
                                            header.getContext()
                                        )}
                                    </div>
                                )}
                            </th>
                        );
                    })}
                </tr>
            ))}
        </thead>
    );
}
