'use client';

import { useMemo, useState, type ReactNode } from 'react';
import {
    type ColumnDef,
    type ColumnFiltersState,
    type RowSelectionState,
    type SortingState,
    type VisibilityState,
    flexRender,
    getCoreRowModel,
    getFacetedRowModel,
    getFacetedUniqueValues,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    useReactTable,
} from '@tanstack/react-table';
import {
    ArrowUpDown,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    Download,
    Search,
    Trash2,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { exportToCsv } from '@/lib/export-csv';
import { cn } from '@/lib/cn';

import { ColumnFilter, filterFnForVariant } from './components/column-filter';
import { ColumnVisibility } from './components/column-visibility';
import { FilterViews } from './components/filter-views';
import type { SavedView } from '@/store/table-views-store';

import { PageBtn } from './data-table-page-button';
import { DataTableToolbar } from './components/data-table-toolbar';
import { DataTableHeader } from './components/data-table-header';
import { DataTableBody } from './components/data-table-body';
import { DataTableFooter } from './components/data-table-footer';

type ExportColumn<T> = { key: keyof T; label: string };

type DataTableProps<T extends object> = Readonly<{
    columns: ColumnDef<T>[];
    data: T[];
    loading?: boolean;
    searchPlaceholder?: string;
    emptyMessage?: string;
    actions?: ReactNode;
    getRowId?: (row: T) => string;
    onDeleteSelected?: (rows: T[]) => void;
    exportFileName?: string;
    exportColumns?: ExportColumn<T>[];
    recordLabel?: string;
    views?: SavedView[];
    viewsKey?: string;
}>;

export function DataTable<T extends object>({
    columns,
    data,
    loading = false,
    searchPlaceholder = 'Search...',
    emptyMessage = 'No results.',
    actions,
    getRowId,
    onDeleteSelected,
    exportFileName,
    exportColumns,
    recordLabel = 'record',
    views,
    viewsKey,
}: DataTableProps<T>) {
    const [sorting, setSorting] = useState<SortingState>([]);
    const [globalFilter, setGlobalFilter] = useState('');
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(
        () =>
            Object.fromEntries(
                columns
                    .filter((c) => c.meta?.defaultHidden)
                    .map((c) => [
                        (c as { id?: string; accessorKey?: string }).id ??
                        (c as { accessorKey?: string }).accessorKey,
                        false,
                    ])
                    .filter(([k]) => k),
            ),
    );

    const selectable = Boolean(onDeleteSelected);

    const tableColumns = useMemo<ColumnDef<T>[]>(() => {
        const withFilterFns = columns.map((c) => {
            const variant = c.meta?.filterVariant;
            if (!variant || c.filterFn) return c;
            return { ...c, filterFn: filterFnForVariant<T>(variant) };
        });
        if (!selectable) return withFilterFns;
        const selectColumn: ColumnDef<T> = {
            id: '__select',
            enableSorting: false,
            header: ({ table }) => (
                <Checkbox
                    variant="header"
                    checked={table.getIsAllRowsSelected()}
                    indeterminate={table.getIsSomeRowsSelected()}
                    onCheckedChange={(v) => table.toggleAllRowsSelected(v)}
                />
            ),
            cell: ({ row }) => (
                <Checkbox
                    variant="row"
                    checked={row.getIsSelected()}
                    onCheckedChange={(v) => row.toggleSelected(v)}
                />
            ),
        };
        return [selectColumn, ...withFilterFns];
    }, [columns, selectable]);

    const table = useReactTable({
        data,
        columns: tableColumns,
        state: {
            sorting,
            globalFilter,
            columnFilters,
            rowSelection,
            columnVisibility,
        },
        getRowId,
        enableRowSelection: selectable,
        onSortingChange: setSorting,
        onGlobalFilterChange: setGlobalFilter,
        onColumnFiltersChange: setColumnFilters,
        onRowSelectionChange: setRowSelection,
        onColumnVisibilityChange: setColumnVisibility,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getFacetedRowModel: getFacetedRowModel(),
        getFacetedUniqueValues: getFacetedUniqueValues(),
        initialState: { pagination: { pageSize: 10 } },
    });

    const filteredRows = table.getFilteredRowModel().rows;
    const selectedRows = table.getSelectedRowModel().rows.map((r) => r.original);
    const selectedCount = selectedRows.length;

    const handleExport = () => {
        if (!exportFileName) return;
        const rows = filteredRows.map((r) => r.original);
        exportToCsv(exportFileName, rows, exportColumns);
    };

    return (
        <div className="space-y-3">
            {/* Saved filter views */}
            {views && viewsKey && (
                <FilterViews
                    viewsKey={viewsKey}
                    defaults={views}
                    activeValue={columnFilters}
                    emptyValue={[]}
                    onApply={(v) =>
                        setColumnFilters(v as ColumnFiltersState)
                    }
                />
            )}

            {/* Command bar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                    <DataTableToolbar
                        table={table}
                        actions={actions}
                        exportFileName={exportFileName}
                        exportColumns={exportColumns}
                        recordLabel={recordLabel}
                        filteredRows={filteredRows}
                        selectedRows={selectedRows}
                        selectedCount={selectedCount}
                        searchPlaceholder={searchPlaceholder}
                        globalFilter={globalFilter}
                        onGlobalFilterChange={setGlobalFilter}
                        onDeleteSelected={onDeleteSelected}
                        onExport={handleExport}
                        clearSelection={() => setRowSelection({})}
                    />

                    {selectable && selectedCount > 0 && (
                        <>
                            <span className="ml-1 text-sm text-[var(--text-secondary)]">
                                {selectedCount} selected
                            </span>
                            <ConfirmDialog
                                title={`Delete ${selectedCount} ${recordLabel}${selectedCount > 1 ? 's' : ''}?`}
                                description="The selected records will be permanently removed."
                                onConfirm={() => {
                                    onDeleteSelected?.(selectedRows);
                                    setRowSelection({});
                                }}
                                trigger={
                                    <Button
                                        variant="danger"
                                        size="sm"
                                        leftIcon={<Trash2 size={15} />}
                                    >
                                        Delete
                                    </Button>
                                }
                            />
                        </>
                    )}
                </div>
            </div>

            {/* Grid */}
            <Card>
                <table>
                    <DataTableHeader table={table} />
                </table>

                <table>
                    <DataTableBody
                        table={table}
                        loading={loading}
                        emptyMessage={emptyMessage}
                        columnCount={tableColumns.length}
                    />
                </table>

                <DataTableFooter
                    table={table}
                    filteredRows={filteredRows}
                    selectedCount={selectedCount}
                    recordLabel={recordLabel}
                />
            </Card>
        </div >
    );
}
