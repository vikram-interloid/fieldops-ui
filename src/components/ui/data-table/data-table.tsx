import { useMemo, useState } from "react";
import {
    getCoreRowModel,
    getFilteredRowModel,
    getFacetedRowModel,
    getFacetedUniqueValues,
    getPaginationRowModel,
    getSortedRowModel,
    useReactTable,
    type ColumnDef,
    type ColumnFiltersState,
} from "@tanstack/react-table";
import { DataTableProps, type TableDensity } from "./types";
import { DataTableToolbar } from "./components/data-table-toolbar";
import { DataTableHeader } from "./components/data-table-header";
import { DataTableBody } from "./components/data-table-body";
import { DataTableFooter } from "./components/data-table-footer";
import { filterFnForVariant } from "./components/column-filter";
import { Checkbox } from "../checkbox/checkbox";
import { cn } from "@/lib/cn";


export function DataTable<T extends object>({
    columns: userColumns,
    data,
    className,
    getRowId,
    loading = false,
    emptyMessage = "No data available",
    recordLabel = "record",
    searchPlaceholder,
    actions,
    toolbarEnd,
    onDeleteSelected,
    exportFileName,
    exportColumns,
    views,
    viewsKey,
    initialFilters,
    defaultPageSize = 25,
    density: propDensity = 'compact',
    onDensityChange: propOnDensityChange,
    enableDensityToggle = true,
    striped = true,
    selectionColor = 'primary',
    verticalLines = true,
}: Readonly<DataTableProps<T>>) {

    const [internalDensity, setInternalDensity] = useState<TableDensity>(propDensity ?? 'compact');
    const density = propDensity !== 'compact' && propDensity !== internalDensity ? propDensity : internalDensity;
    const handleDensityChange = (d: TableDensity) => {
        setInternalDensity(d);
        propOnDensityChange?.(d);
    };

    const [globalFilter, setGlobalFilter] = useState("");
    const [rowSelection, setRowSelection] = useState({});
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>(
        initialFilters ?? [],
    );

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
            enableResizing: false,
            size: 48,
            meta: {
                minWidth: 48,
                maxWidth: 48,
                align: 'center',
            },
        };

        // Attach the appropriate filter fn to any column that declares a variant.
        const withFilters = userColumns.map((col) => {
            const variant = col.meta?.filterVariant;
            if (!variant || col.filterFn) return col;
            return { ...col, filterFn: filterFnForVariant<T>(variant) };
        });

        return [selectColumn, ...withFilters];
    }, [userColumns]);

    const initialHidden = useMemo(
        () =>
            Object.fromEntries(
                userColumns
                    .filter((c) => c.meta?.defaultHidden && c.id)
                    .map((c) => [c.id as string, false]),
            ),
        [userColumns],
    );

    const table = useReactTable<T>({
        data,
        columns,
        getRowId,
        enableRowSelection: true,
        enableColumnResizing: true,
        columnResizeMode: 'onChange',
        defaultColumn: {
            minSize: 80,
            size: 180,
            maxSize: 640,
        },
        onRowSelectionChange: setRowSelection,
        onGlobalFilterChange: setGlobalFilter,
        onColumnFiltersChange: setColumnFilters,
        state: {
            globalFilter,
            rowSelection,
            columnFilters,
        },
        initialState: {
            columnVisibility: initialHidden,
            pagination: {
                pageSize: defaultPageSize,
            },
        },
        getCoreRowModel: getCoreRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFacetedRowModel: getFacetedRowModel(),
        getFacetedUniqueValues: getFacetedUniqueValues(),
        getPaginationRowModel: getPaginationRowModel(),
    });

    const selectedRows = table
        .getFilteredSelectedRowModel()
        .rows.map((r) => r.original);

    const handleDeleteSelected = () => {
        if (!onDeleteSelected || selectedRows.length === 0) return;
        onDeleteSelected(selectedRows);
        setRowSelection({});
    };

    const handleExport = () => {
        if (!exportColumns?.length) return;
        const rows = table.getFilteredRowModel().rows.map((r) => r.original);
        const escape = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
        const header = exportColumns.map((c) => escape(c.label)).join(',');
        const body = rows
            .map((row) =>
                exportColumns
                    .map((c) => escape((row as Record<string, unknown>)[c.key as string]))
                    .join(','),
            )
            .join('\n');
        const csv = `${header}\n${body}`;
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = exportFileName ?? 'export.csv';
        link.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className={cn('flex flex-col gap-3', className)}>
            <DataTableToolbar
                table={table}
                actions={actions}
                searchPlaceholder={searchPlaceholder}
                globalFilter={globalFilter}
                selectedCount={selectedRows.length}
                onGlobalFilterChange={setGlobalFilter}
                onDeleteSelected={onDeleteSelected ? handleDeleteSelected : undefined}
                onExport={exportColumns?.length ? handleExport : undefined}
                toolbarEnd={toolbarEnd}
                views={views}
                viewsKey={viewsKey}
                columnFilters={columnFilters}
                onApplyView={(v) => setColumnFilters(v ?? [])}
                density={density}
                onDensityChange={handleDensityChange}
                enableDensityToggle={enableDensityToggle}
            />

            {/* Unified modern table container with border, subtle shadow, sticky header, and integrated footer */}
            <div className="flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-xs">
                <div className="overflow-auto max-h-[calc(100vh-300px)] min-h-[300px]">
                    <table
                        className="min-w-full table-fixed border-separate border-spacing-0"
                        style={{ width: table.getCenterTotalSize() }}
                    >
                        <DataTableHeader table={table} density={density} verticalLines={verticalLines} />
                        <DataTableBody
                            table={table}
                            loading={loading}
                            emptyMessage={emptyMessage}
                            columnCount={columns.length}
                            density={density}
                            striped={striped}
                            selectionColor={selectionColor}
                            verticalLines={verticalLines}
                        />
                    </table>
                </div>

                <DataTableFooter
                    table={table}
                    recordLabel={recordLabel}
                    loading={loading}
                />
            </div>
        </div>
    );
}
