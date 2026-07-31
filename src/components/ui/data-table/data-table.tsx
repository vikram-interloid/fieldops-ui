import { useState } from "react";
import { getCoreRowModel, useReactTable } from "@tanstack/react-table";
import { DataTableProps } from "./types";
import { DataTableToolbar } from "./components/data-table-toolbar";
import { DataTableHeader } from "./components/data-table-header";
import { DataTableBody } from "./components/data-table-body";
import { DataTableFooter } from "./components/data-table-footer";


export function DataTable<T extends object>({
    columns,
    data,
    className,
}: Readonly<DataTableProps<T>>) {

    const [globalFilter, setGlobalFilter] = useState("");
    const [rowSelection, setRowSelection] = useState({});
    
    const table = useReactTable<T>({
        data,
        columns,
        enableRowSelection: true,
        onRowSelectionChange: setRowSelection,
        state: {
            globalFilter,
            rowSelection
        },
        onGlobalFilterChange: setGlobalFilter,
        getCoreRowModel: getCoreRowModel(),
    });

    return (
        <div className={className}>
            <DataTableToolbar
                table={table}
            />

            <div className="rounded-t-4xl rounded-b-2xl border border-gray-200 bg-gray-200 p-1.5">
                {/* The scrolling area sits inside the grey padding */}
                <div className="h-[720px] overflow-auto rounded-2xl bg-[var(--surface-primary)] ">
                    <table className="w-full min-w-max">
                        <DataTableHeader table={table} />
                        <DataTableBody
                            table={table}
                            loading={false}
                            emptyMessage="No data available"
                            columnCount={columns.length}
                        />
                    </table>
                </div>
            </div>
            <DataTableFooter
                table={table}
                recordLabel="record"
            />
        </div>
    )
}
