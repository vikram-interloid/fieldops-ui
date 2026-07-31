'use client';

import {
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
} from 'lucide-react';

import type { DataTablePaginationProps } from '../types';

import { PageBtn } from '../data-table-page-button';

export function DataTablePagination<T extends object>({
    table,
}: Readonly<DataTablePaginationProps<T>>) {
    const {
        pageIndex,
        pageSize,
    } = table.getState().pagination;

    const pageCount = Math.max(table.getPageCount(), 1);

    return (
        <div className="flex items-center gap-5">

            <label className="flex items-center gap-2 text-sm">
                <span className="text-(--text-secondary)">
                    Rows
                </span>

                <select
                    value={pageSize}
                    onChange={(e) => table.setPageSize(Number(e.target.value))}
                    className="
                        h-9
                        rounded-lg
                        border
                        border-(--border-primary)
                        bg-(--surface)
                        px-2
                        text-sm
                    "
                >
                    {[10, 25, 50, 100].map((size) => (
                        <option
                            key={size}
                            value={size}
                        >
                            {size}
                        </option>
                    ))}
                </select>
            </label>

            <span className="text-sm text-(--text-secondary)">
                Page{" "}
                <span className="font-medium text-(--text-primary)">
                    {pageIndex + 1}
                </span>{" "}
                of{" "}
                <span className="font-medium text-(--text-primary)">
                    {pageCount}
                </span>
            </span>

            <div className="flex items-center gap-1">

                <PageBtn
                    label="First page"
                    onClick={() => table.setPageIndex(0)}
                    disabled={!table.getCanPreviousPage()}
                >
                    <ChevronsLeft size={16} />
                </PageBtn>

                <PageBtn
                    label="Previous page"
                    onClick={() => table.previousPage()}
                    disabled={!table.getCanPreviousPage()}
                >
                    <ChevronLeft size={16} />
                </PageBtn>

                <PageBtn
                    label="Next page"
                    onClick={() => table.nextPage()}
                    disabled={!table.getCanNextPage()}
                >
                    <ChevronRight size={16} />
                </PageBtn>

                <PageBtn
                    label="Last page"
                    onClick={() =>
                        table.setPageIndex(
                            table.getPageCount() - 1
                        )
                    }
                    disabled={!table.getCanNextPage()}
                >
                    <ChevronsRight size={16} />
                </PageBtn>

            </div>

        </div>
    );
}
