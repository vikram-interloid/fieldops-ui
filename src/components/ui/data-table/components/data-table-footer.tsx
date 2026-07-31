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
                mt-4
                flex
                flex-wrap
                items-center
                justify-between
                gap-4
                rounded-xl
                border
                border-(--border-primary)
                bg-(--surface)
                px-4
                py-3
            "
        >
            <div className="text-sm text-(--text-secondary)">
                {filteredCount === totalCount ? (
                    <>
                        Showing{" "}
                        <span className="font-medium text-(--text-primary)">
                            {totalCount}
                        </span>{" "}
                        {recordLabel}
                        {totalCount === 1 ? "" : "s"}
                    </>
                ) : (
                    <>
                        Showing{" "}
                        <span className="font-medium text-(--text-primary)">
                            {filteredCount}
                        </span>{" "}
                        of{" "}
                        <span className="font-medium text-(--text-primary)">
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
                    <span className="font-medium text-(--primary)">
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
