import type { ReactNode } from "react";
import type {
    ColumnDef,
    ColumnFiltersState,
    Table,
 } from "@tanstack/react-table";
import type { SavedView } from "@/store/table-views-store";

export type DataTableAlignment =
  | "left"
  | "center"
  | "right";

export type DataTableVariant =
  | "text"
  | "badge"
  | "status"
  | "avatar"
  | "progress"
  | "date"
  | "actions";

export interface DataTableProps<T extends object> {
    columns: DataTableColumnDef<T>[];
    data: T[];
    toolbar?: DataTableToolbarOptions;
    loading?: boolean;
    emptyMessage?: string;
    recordLabel?: string;
    getRowId?: (row: T) => string;
    className?: string;
    selection?: DataTableSelectionProps<T>;
    export?: DataTableExportProps<T>;

    /* Convenience flat props used by feature tables. */
    searchPlaceholder?: string;
    actions?: ReactNode;
    /** Extra controls rendered at the end (right) of the toolbar. */
    toolbarEnd?: ReactNode;
    onDeleteSelected?: (rows: T[]) => void;
    exportFileName?: string;
    exportColumns?: ExportColumn<T>[];

    /* Saved filter-view presets (optional). */
    views?: SavedView[];
    viewsKey?: string;
    /** Initial column filters — used to open on a default view. */
    initialFilters?: ColumnFiltersState;
}

interface DataTableSelectionProps<T extends object> {
    onDeleteSelected?: (rows: T[]) => void;
}

interface DataTableExportProps<T extends object> {
    fileName?: string;
    columns?: ExportColumn<T>[];
}

export type ExportColumn<T> = {
    key: keyof T;
    label: string;
};

export type DataTableColumnDef<T extends object> = ColumnDef<T>;

export interface DataTableToolbarProps<T extends object> {
    table: Table<T>;
    actions?: ReactNode;
    searchPlaceholder?: string;
    globalFilter?: string;
    filteredRowCount?: number;
    selectedCount?: number;
    onGlobalFilterChange?: (value: string) => void;
    onExport?: () => void;
    onDeleteSelected?: () => void;
    toolbarEnd?: ReactNode;
    /* Saved views rendered inline in the same bar. */
    views?: SavedView[];
    viewsKey?: string;
    columnFilters?: ColumnFiltersState;
    onApplyView?: (value: ColumnFiltersState) => void;
}

export interface DataTableToolbarOptions {
    searchPlaceholder?: string;
    actions?: ReactNode;
    enableSearch?: boolean;
    enableExport?: boolean;
    onExport?: () => void;
}

export interface DataTableFooterProps<T extends object> {
    table: Table<T>;
    recordLabel: string;
    loading?: boolean;
}

export interface DataTablePaginationProps<T extends object> {
    table: Table<T>;
}
