import type { ReactNode } from "react";
import type {
    ColumnDef,
    Table,
 } from "@tanstack/react-table";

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
