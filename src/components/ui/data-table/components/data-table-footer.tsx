'use client';

import {
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
} from 'lucide-react';
import type { Row, Table } from '@tanstack/react-table';

import { PageBtn } from '../data-table-page-button';

type DataTableFooterProps<T extends object> = Readonly<{
    table: Table<T>;
    filteredRows: Row<T>[];
    selectedCount: number;
    recordLabel: string;
    loading?: boolean;
}>;

export function DataTableFooter<T extends object>({
    table,
    filteredRows,
    selectedCount,
    recordLabel,
    loading = false,
}: DataTableFooterProps<T>) {
    if (loading) {
        return null;
    }

    const {
        pageIndex,
        pageSize,
    } = table.getState().pagination;

    const total = filteredRows.length;
    const pageCount = Math.max(table.getPageCount(), 1);

    const start = total === 0 ? 0 : pageIndex * pageSize + 1;
    const end = Math.min(start + pageSize - 1, total);

    const recordText =
        selectedCount > 0
            ? `${selectedCount} of ${total} selected`
            : total === 0
                ? `0 ${recordLabel}s`
                : `${start}–${end} of ${total} ${recordLabel}${total === 1 ? '' : 's'}`;

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] px-4 py-2.5 text-xs text-[var(--text-secondary)]">
            <span>{recordText}</span>

            <div className="flex items-center gap-3">
                <label className="flex items-center gap-1.5">
                    Rows
                    <select
                        value={pageSize}
                        onChange={(e) =>
                            table.setPageSize(Number(e.target.value))
                        }
                        className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-1.5 py-1 text-[var(--text-primary)]"
                    >
                        {[10, 25, 50, 100].map((size) => (
                            <option key={size} value={size}>
                                {size}
                            </option>
                        ))}
                    </select>
                </label>

                <span>
                    Page {pageIndex + 1} of {pageCount}
                </span>

                <div className="flex items-center gap-1">
                    <PageBtn
                        label="First page"
                        onClick={() => table.setPageIndex(0)}
                        disabled={!table.getCanPreviousPage()}
                    >
                        <ChevronsLeft size={15} />
                    </PageBtn>

                    <PageBtn
                        label="Previous page"
                        onClick={() => table.previousPage()}
                        disabled={!table.getCanPreviousPage()}
                    >
                        <ChevronLeft size={15} />
                    </PageBtn>

                    <PageBtn
                        label="Next page"
                        onClick={() => table.nextPage()}
                        disabled={!table.getCanNextPage()}
                    >
                        <ChevronRight size={15} />
                    </PageBtn>

                    <PageBtn
                        label="Last page"
                        onClick={() =>
                            table.setPageIndex(table.getPageCount() - 1)
                        }
                        disabled={!table.getCanNextPage()}
                    >
                        <ChevronsRight size={15} />
                    </PageBtn>
                </div>
            </div>
        </div>
    );
}
