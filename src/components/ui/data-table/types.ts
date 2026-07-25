import type { ReactNode } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { SavedView } from "@/store/table-views-store";

export type ExportColumn<T> = {
    key: keyof T;
    label: string;
};

export type DataTableProps<T extends object> = {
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
};
