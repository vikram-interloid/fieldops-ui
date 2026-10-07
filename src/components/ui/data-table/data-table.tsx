import { useEffect, useMemo, useRef, useState } from "react";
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
    type VisibilityState,
} from "@tanstack/react-table";
import { DataTableProps, type TableDensity } from "./types";
import { DataTableToolbar } from "./components/data-table-toolbar";
import { DataTableHeader } from "./components/data-table-header";
import { DataTableBody } from "./components/data-table-body";
import { DataTableFooter } from "./components/data-table-footer";
import { filterFnForVariant } from "./components/column-filter";
import { extractVisibleIncludes } from "./utils/include-utils";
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
    onIncludesChange,
    columnVisibility: propColumnVisibility,
    onColumnVisibilityChange: propOnColumnVisibilityChange,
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
                <div className="flex items-center justify-center w-full">
                    <Checkbox
                        checked={table.getIsAllPageRowsSelected()}
                        indeterminate={table.getIsSomePageRowsSelected()}
                        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
                        ariaLabel="Select all"
                        variant="header"
                    />
                </div>
            ),
            cell: ({ row }) => (
                <div className="flex items-center justify-center w-full">
                    <Checkbox
                        checked={row.getIsSelected()}
                        indeterminate={row.getIsSomeSelected()}
                        onCheckedChange={(value) => row.toggleSelected(!!value)}
                        ariaLabel="Select row"
                        variant="row"
                    />
                </div>
            ),
            enableSorting: false,
            enableHiding: false,
            enableResizing: false,
            size: 44,
            minSize: 44,
            maxSize: 44,
            meta: {
                minWidth: 44,
                maxWidth: 44,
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

    const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(
        propColumnVisibility ?? initialHidden,
    );

    useEffect(() => {
        if (propColumnVisibility) {
            setColumnVisibility(propColumnVisibility);
        }
    }, [propColumnVisibility]);

    const lastIncludesRef = useRef<string | null>(null);

    useEffect(() => {
        if (!onIncludesChange) return;
        const visibleIncludes = extractVisibleIncludes(userColumns, columnVisibility);
        const key = [...visibleIncludes].sort().join(',');
        if (lastIncludesRef.current !== key) {
            lastIncludesRef.current = key;
            onIncludesChange(visibleIncludes);
        }
    }, [columnVisibility, userColumns, onIncludesChange]);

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
        onColumnVisibilityChange: (updaterOrValue) => {
            const next =
                typeof updaterOrValue === 'function'
                    ? updaterOrValue(columnVisibility)
                    : updaterOrValue;

            // Ensure every table always has at least one content column visible
            const hideableCols = table
                .getAllLeafColumns()
                .filter((c) => c.getCanHide() && c.id !== '__select' && c.id !== 'select');
            const hasRemaining = hideableCols.some((col) => next[col.id] !== false);
            if (!hasRemaining && hideableCols.length > 0) {
                return;
            }

            setColumnVisibility(next);
            propOnColumnVisibilityChange?.(next);
        },
        state: {
            globalFilter,
            rowSelection,
            columnFilters,
            columnVisibility,
        },
        initialState: {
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
                recordLabel={recordLabel}
            />

            {/* Unified modern table container with border, drop shadow, sticky header, and integrated footer */}
            <div className="flex flex-col overflow-hidden rounded-2xl border border-(--border) bg-surface shadow-[var(--shadow-md)] hover:shadow-[var(--shadow-hover)] hover:border-[var(--border-primary)] transition-[border-color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]">
                <div className="overflow-auto max-h-[calc(100vh-300px)] min-h-[400px]">
                    <table
                        className="min-w-full table-fixed border-separate border-spacing-0"
                        style={{ width: table.getCenterTotalSize() }}
                    >
                        <colgroup>
                            {table.getVisibleLeafColumns().map((col) => {
                                const meta = col.columnDef.meta;
                                const isSelect = col.id === 'select';
                                return (
                                    <col
                                        key={col.id}
                                        className={isSelect ? 'w-11 min-w-11 max-w-11' : undefined}
                                        style={{
                                            width: isSelect ? 44 : (col.getIsResizing() || col.columnDef.size !== undefined ? col.getSize() : undefined),
                                            minWidth: isSelect ? 44 : meta?.minWidth,
                                            maxWidth: isSelect ? 44 : meta?.maxWidth,
                                        }}
                                    />
                                );
                            })}
                        </colgroup>
                        <DataTableHeader table={table} density={density} verticalLines={verticalLines} />
                        <DataTableBody
                            table={table}
                            loading={loading}
                            emptyMessage={emptyMessage}
                            columnCount={table.getVisibleLeafColumns().length}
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
