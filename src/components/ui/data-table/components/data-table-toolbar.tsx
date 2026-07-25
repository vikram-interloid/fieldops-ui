import { ReactNode } from "react";
import { ExportColumn } from "../types";
import { Row, Table } from "@tanstack/react-table";

type DataTableToolbarProps<T extends object> = {
    table: Table<T>;

    actions?: ReactNode;

    exportFileName?: string;

    exportColumns?: ExportColumn<T>[];

    recordLabel: string;

    filteredRows: Row<T>[];

    selectedRows: T[];

    selectedCount: number;

    searchPlaceholder: string;

    globalFilter: string;

    onGlobalFilterChange: (value: string) => void;

    onDeleteSelected?: (rows: T[]) => void;
};
