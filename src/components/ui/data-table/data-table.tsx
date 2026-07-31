import { useMemo, useState } from "react";
import {
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    useReactTable,
    ColumnDef,
} from "@tanstack/react-table";
import { DataTableProps } from "./types";
import { DataTableToolbar } from "./components/data-table-toolbar";
import { DataTableHeader } from "./components/data-table-header";
import { DataTableBody } from "./components/data-table-body";
import { DataTableFooter } from "./components/data-table-footer";
import { Checkbox } from "../checkbox/checkbox";


export function DataTable<T extends object>({
    columns: userColumns,
    data,
    className,
    getRowId,
}: Readonly<DataTableProps<T>>) {

    const [globalFilter, setGlobalFilter] = useState("");
    const [rowSelection, setRowSelection] = useState({});

    const columns = useMemo<ColumnDef<T>[]>(() => {
        const selectColumn: ColumnDef<T> = {
            id: 'select',
            header: ({ table }) => (
                <Checkbox
                    checked={table.getIsAllPageRowsSelected()}
                    indeterminate={table.getIsSomePageRowsSelected()}
                    onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
                    ariaLabel="Select all"
                    variant="header"
                />
            ),
            cell: ({ row }) => (
                <Checkbox
                    checked={row.getIsSelected()}
                    indeterminate={row.getIsSomeSelected()}
                    onCheckedChange={(value) => row.toggleSelected(!!value)}
                    ariaLabel="Select row"
                    variant="row"
                />
            ),
            enableSorting: false,
            enableHiding: false,
            meta: {
                minWidth: 48,
                maxWidth: 48,
                align: 'center',
            },
        };
        return [selectColumn, ...userColumns];
    }, [userColumns]);

    const table = useReactTable<T>({
        data,
        columns,
        getRowId,
        enableRowSelection: true,
        onRowSelectionChange: setRowSelection,
        state: {
            globalFilter,
            rowSelection
        },
        onGlobalFilterChange: setGlobalFilter,
        getCoreRowModel: getCoreRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
    });

    return (
        <div className={className}>
            <DataTableToolbar
                table={table}
            />

            <div className="rounded-t-4xl rounded-b-2xl border border-gray-200 bg-gray-200 p-1.5">
                {/* The scrolling area sits inside the grey padding */}
                <div className="max-h-[calc(100vh-280px)] min-h-[350px] overflow-auto rounded-2xl bg-[var(--surface-primary)]">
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
