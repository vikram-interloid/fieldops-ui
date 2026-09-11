'use client';


import type { DataTableFooterProps } from '../types';

import { DataTablePagination } from './data-table-pagination';


export function DataTableFooter<T extends object>({
    table,
    recordLabel,
    loading = false,
}: Readonly<DataTableFooterProps<T>>) {
    if (loading) {
        return null;
    }


    const filteredCount =
        table.getFilteredRowModel().rows.length;

    const selectedCount =
        table.getFilteredSelectedRowModel().rows.length;

    const totalCount =
        table.getCoreRowModel().rows.length;


    return (
        <footer
            className="
                sticky
                bottom-0
                z-20
                mt-4
                flex
                flex-wrap
                items-center
                justify-between
                gap-4
                rounded-xl
                border
                border-[var(--border)]
                bg-[var(--surface)]
                px-4
                py-3
                shadow-[0_-4px_12px_-6px_rgba(16,24,40,0.18)]
            "
        >
            <div className="text-sm text-[var(--text-secondary)]">
                {filteredCount === totalCount ? (
                    <>
                        Showing{" "}
                        <span className="font-medium text-[var(--text-primary)]">
                            {totalCount}
                        </span>{" "}
                        {recordLabel}
                        {totalCount === 1 ? "" : "s"}
                    </>
                ) : (
                    <>
                        Showing{" "}
                        <span className="font-medium text-[var(--text-primary)]">
                            {filteredCount}
                        </span>{" "}
                        of{" "}
                        <span className="font-medium text-[var(--text-primary)]">
                            {totalCount}
                        </span>{" "}
                        {recordLabel}
                        {totalCount === 1 ? "" : "s"}
                    </>
                )}
            </div>
            {/* Centre */}
            <div className="text-sm">
                {selectedCount > 0 && (
                    <span className="font-medium text-[var(--primary)]">
                        {selectedCount} selected
                    </span>
                )}
            </div>
            {/* Right */}
            <DataTablePagination
                table={table}
            />
        </footer>
    );
}
