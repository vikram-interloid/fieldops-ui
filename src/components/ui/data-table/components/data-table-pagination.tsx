'use client';

import {
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    Check,
} from 'lucide-react';

import type { DataTablePaginationProps } from '../types';

import { PageBtn } from '../data-table-page-button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu/dropdown-menu';

export function DataTablePagination<T extends object>({
    table,
}: Readonly<DataTablePaginationProps<T>>) {
    const {
        pageIndex,
        pageSize,
    } = table.getState().pagination;

    const pageCount = Math.max(table.getPageCount(), 1);
    const PAGE_SIZES = [10, 25, 50, 100];

    return (
        <div className="flex items-center gap-5">
            <div className="flex items-center gap-2 text-sm">
                <span className="text-[var(--text-secondary)]">
                    Rows
                </span>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button
                            type="button"
                            className="
                                flex
                                h-9
                                items-center
                                gap-2
                                rounded-lg
                                border
                                border-[var(--border)]
                                bg-[var(--surface)]
                                px-2
                                py-1
                                text-sm
                                font-medium
                                text-[var(--text-primary)]
                                shadow-xs
                                transition-colors
                                hover:border-[var(--primary)]
                                focus:outline-none
                            "
                        >
                            <span>{pageSize}</span>
                            <ChevronDown size={14} className="text-[var(--text-secondary)]" />
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="min-w-12 px-1">
                        {PAGE_SIZES.map((size) => (
                            <DropdownMenuItem
                                key={size}
                                onClick={() => table.setPageSize(size)}
                                className="justify-between"
                            >
                                <span>{size}</span>
                                {/* {pageSize === size && (
                                    <Check size={14} className="text-[var(--primary)]" />
                                )} */}
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            <span className="text-sm text-[var(--text-secondary)]">
                Page{" "}
                <span className="font-medium text-[var(--text-primary)]">
                    {pageIndex + 1}
                </span>{" "}
                of{" "}
                <span className="font-medium text-[var(--text-primary)]">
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
