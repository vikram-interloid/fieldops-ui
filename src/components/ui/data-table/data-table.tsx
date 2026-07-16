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

import { ColumnFilter, filterFnForVariant } from './column-filter';
import { ColumnVisibility } from './column-visibility';
import { FilterViews } from './filter-views';
import type { SavedView } from '@/store/table-views-store';

type ExportColumn<T> = { key: keyof T; label: string };

/** Compact icon button for the pagination controls. */
function PageBtn({
    label,
    onClick,
    disabled,
    children,
}: {
    label: string;
    onClick: () => void;
    disabled: boolean;
    children: ReactNode;
}) {
    return (
        <button
            type="button"
            aria-label={label}
            onClick={onClick}
            disabled={disabled}
            className={cn(
                'flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border)] text-[var(--text-secondary)] transition-colors',
                'hover:text-[var(--text-primary)] disabled:opacity-40',
            )}
        >
            {children}
        </button>
    );
}

type DataTableProps<T extends object> = {
    columns: ColumnDef<T>[];
    data: T[];
    loading?: boolean;
    searchPlaceholder?: string;
    emptyMessage?: string;
    /** Primary command-bar actions (e.g. a "New" button). */
    actions?: ReactNode;
    /** Stable id per row — required for reliable selection. */
    getRowId?: (row: T) => string;
    /** Enables row checkboxes + bulk delete. */
    onDeleteSelected?: (rows: T[]) => void;
    /** Enables an "Export" command that downloads the visible rows. */
    exportFileName?: string;
    exportColumns?: ExportColumn<T>[];
    /** Singular noun for footer/selection labels (e.g. "asset"). */
    recordLabel?: string;
    /** Built-in filter views (preset pills). Each value is a ColumnFiltersState. */
    views?: SavedView[];
    /** Stable id for persisting user-saved custom views. Required with `views`. */
    viewsKey?: string;
};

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
    // Columns flagged defaultHidden in their meta start collapsed (e.g. relation
    // columns), revealed on demand via the column picker.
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
        // Attach the matching filter function to any column that declares a
        // filterVariant in its meta (unless it already set one explicitly).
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
                    checked={table.getIsAllRowsSelected()}
                    indeterminate={table.getIsSomeRowsSelected()}
                    onCheckedChange={(v) => table.toggleAllRowsSelected(v)}
                    ariaLabel="Select all"
                />
            ),
            cell: ({ row }) => (
                <Checkbox
                    checked={row.getIsSelected()}
                    onCheckedChange={(v) => row.toggleSelected(v)}
                    ariaLabel="Select row"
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
                    {actions}
                    {exportFileName && (
                        <ConfirmDialog
                            title="Export data?"
                            description={`Download ${filteredRows.length} ${recordLabel}${
                                filteredRows.length === 1 ? '' : 's'
                            } (matching the current filters) as a CSV file.`}
                            confirmLabel="Export"
                            confirmVariant="primary"
                            onConfirm={handleExport}
                            trigger={
                                <Button variant="outline" size="sm">
                                    <Download size={15} />
                                    Export
                                </Button>
                            }
                        />
                    )}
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
                                    <Button variant="danger" size="sm">
                                        <Trash2 size={15} />
                                        Delete
                                    </Button>
                                }
                            />
                        </>
                    )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <div className="relative w-full sm:w-64">
                        <Search
                            size={16}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]"
                        />
                        <Input
                            value={globalFilter}
                            onChange={(e) => setGlobalFilter(e.target.value)}
                            placeholder={searchPlaceholder}
                            className="h-9 pl-9"
                        />
                    </div>
                    <ColumnVisibility table={table} />
                </div>
            </div>

            {/* Grid */}
            <Card className="overflow-hidden p-0">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-[color-mix(in_srgb,var(--text-secondary)_6%,transparent)]">
                            {table.getHeaderGroups().map((headerGroup) => (
                                <tr
                                    key={headerGroup.id}
                                    className="border-b border-[var(--border)]"
                                >
                                    {headerGroup.headers.map((header) => {
                                        const canSort =
                                            header.column.getCanSort();
                                        const isSelect =
                                            header.column.id === '__select';
                                        const canFilter = Boolean(
                                            header.column.columnDef.meta
                                                ?.filterVariant,
                                        );
                                        return (
                                            <th
                                                key={header.id}
                                                className={cn(
                                                    'group/th px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)] select-none',
                                                    isSelect && 'w-10',
                                                )}
                                            >
                                                <span className="inline-flex items-center gap-1">
                                                    <span
                                                        onClick={header.column.getToggleSortingHandler()}
                                                        className={cn(
                                                            'inline-flex items-center gap-1.5',
                                                            canSort &&
                                                                'cursor-pointer hover:text-[var(--text-primary)]',
                                                        )}
                                                    >
                                                        {header.column.columnDef
                                                            .header
                                                            ? flexRender(
                                                                  header.column
                                                                      .columnDef
                                                                      .header,
                                                                  header.getContext(),
                                                              )
                                                            : (header.column
                                                                  .columnDef.meta
                                                                  ?.columnLabel ??
                                                              header.column.id)}
                                                        {canSort && (
                                                            <ArrowUpDown
                                                                size={12}
                                                                className="opacity-50"
                                                            />
                                                        )}
                                                    </span>
                                                    {canFilter && (
                                                        <ColumnFilter
                                                            column={
                                                                header.column
                                                            }
                                                        />
                                                    )}
                                                </span>
                                            </th>
                                        );
                                    })}
                                </tr>
                            ))}
                        </thead>

                        <tbody>
                            {loading &&
                                Array.from({ length: 6 }).map((_, i) => (
                                    <tr
                                        key={i}
                                        className="border-b border-[var(--border-subtle)] last:border-0"
                                    >
                                        {tableColumns.map((_, j) => (
                                            <td key={j} className="px-4 py-3">
                                                <Skeleton className="h-4 w-20" />
                                            </td>
                                        ))}
                                    </tr>
                                ))}

                            {!loading &&
                                table.getRowModel().rows.map((row) => (
                                    <tr
                                        key={row.id}
                                        className={cn(
                                            'border-b border-[var(--border-subtle)] last:border-0 transition-colors',
                                            row.getIsSelected()
                                                ? 'bg-[color-mix(in_srgb,var(--primary)_8%,transparent)]'
                                                : 'hover:bg-[color-mix(in_srgb,var(--primary)_5%,transparent)]',
                                        )}
                                    >
                                        {row.getVisibleCells().map((cell) => (
                                            <td
                                                key={cell.id}
                                                className="px-4 py-3 text-[var(--text-primary)]"
                                            >
                                                {flexRender(
                                                    cell.column.columnDef.cell,
                                                    cell.getContext(),
                                                )}
                                            </td>
                                        ))}
                                    </tr>
                                ))}

                            {!loading && table.getRowModel().rows.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={tableColumns.length}
                                        className="px-4 py-12 text-center text-sm text-[var(--text-secondary)]"
                                    >
                                        {emptyMessage}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Footer / record count + pagination */}
                {!loading && (
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] px-4 py-2.5 text-xs text-[var(--text-secondary)]">
                        <span>
                            {selectedCount > 0
                                ? `${selectedCount} of ${filteredRows.length} selected`
                                : (() => {
                                      const total = filteredRows.length;
                                      if (total === 0) return `0 ${recordLabel}s`;
                                      const { pageIndex, pageSize } =
                                          table.getState().pagination;
                                      const start = pageIndex * pageSize + 1;
                                      const end = Math.min(
                                          start + pageSize - 1,
                                          total,
                                      );
                                      return `${start}–${end} of ${total} ${recordLabel}${total === 1 ? '' : 's'}`;
                                  })()}
                        </span>

                        <div className="flex items-center gap-3">
                            <label className="flex items-center gap-1.5">
                                Rows
                                <select
                                    value={table.getState().pagination.pageSize}
                                    onChange={(e) =>
                                        table.setPageSize(Number(e.target.value))
                                    }
                                    className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-1.5 py-1 text-[var(--text-primary)]"
                                >
                                    {[10, 25, 50, 100].map((n) => (
                                        <option key={n} value={n}>
                                            {n}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <span>
                                Page {table.getState().pagination.pageIndex + 1}{' '}
                                of {Math.max(table.getPageCount(), 1)}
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
                                        table.setPageIndex(
                                            table.getPageCount() - 1,
                                        )
                                    }
                                    disabled={!table.getCanNextPage()}
                                >
                                    <ChevronsRight size={15} />
                                </PageBtn>
                            </div>
                        </div>
                    </div>
                )}
            </Card>
        </div>
    );
}
