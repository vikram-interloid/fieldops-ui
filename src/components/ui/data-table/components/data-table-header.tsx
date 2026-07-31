'use client';

import {
    flexRender,
    type Table,
} from '@tanstack/react-table';
import {
    ArrowDown,
    ArrowUp,
    ArrowUpDown,
} from 'lucide-react';

import { cn } from '@/lib/cn';

import { ColumnFilter } from './column-filter';

type DataTableHeaderProps<T extends object> = Readonly<{
    table: Table<T>;
}>;

export function DataTableHeader<T extends object>({
    table,
}: DataTableHeaderProps<T>) {
    return (
        <thead>
            {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                    {headerGroup.headers.map((header) => {
                        const sortable =
                            header.column.getCanSort();

                        const sorted =
                            header.column.getIsSorted();

                        return (
                            <th
                                key={header.id}
                                className={cn(
                                    `
                                    bg-[var(--surface-secondary)]
                                    px-6
                                    py-2
                                    text-left
                                    text-xs
                                    font-semibold
                                    text-[var(--text-secondary)]
                                    first:rounded-l-xl
                                    last:rounded-r-xl
                                    `,
                                    header.column.id === '__select' &&
                                        'w-12 px-3',
                                )}
                            >
                                {header.isPlaceholder ? null : (
                                    <div className="flex flex-col gap-2">
                                        <button
                                            type="button"
                                            disabled={!sortable}
                                            onClick={header.column.getToggleSortingHandler()}
                                            className={cn(
                                                'flex items-center gap-2',
                                                sortable &&
                                                    'cursor-pointer select-none',
                                            )}
                                        >
                                            <span>
                                                {flexRender(
                                                    header.column.columnDef
                                                        .header,
                                                    header.getContext(),
                                                )}
                                            </span>

                                            {sortable &&
                                                (sorted === 'asc' ? (
                                                    <ArrowUp className="size-3.5" />
                                                ) : sorted === 'desc' ? (
                                                    <ArrowDown className="size-3.5" />
                                                ) : (
                                                    <ArrowUpDown className="size-3.5 opacity-40" />
                                                ))}
                                        </button>

                                        {header.column.getCanFilter() && (
                                            <ColumnFilter
                                                column={header.column}
                                            />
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
