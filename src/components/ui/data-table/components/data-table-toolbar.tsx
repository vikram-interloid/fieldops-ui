'use client';

import { ReactNode } from "react";
import { Download, Search, Trash2 } from "lucide-react";
import { Row, Table } from "@tanstack/react-table";

import { Button } from "../../button";
import { ConfirmDialog } from "../../confirm-dialog";
import { Input } from "../../input";

import { ColumnVisibility } from "./column-visibility";
import { ExportColumn } from "../types";

type DataTableToolbarProps<T extends object> = Readonly<{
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

    onExport: () => void;

    clearSelection: () => void;
}>;

export function DataTableToolbar<T extends object>({
    table,
    actions,
    exportFileName,
    recordLabel,
    filteredRows,
    selectedRows,
    selectedCount,
    searchPlaceholder,
    globalFilter,
    onGlobalFilterChange,
    onDeleteSelected,
    onExport,
    clearSelection,
}: DataTableToolbarProps<T>) {

    const handleExport = () => {
            // if (!exportFileName) return;
            return true
            // const rows = filteredRows.map((r) => r.original);
            // exportToCsv(exportFileName, rows, exportColumns);
        };
    
    const setGlobalFilter = (event: any) => {
        return true
    }
        
    return (
        <div className="flex flex-wrap items-center justify-between gap-3">

            {/* Left */}

            <div className="flex flex-wrap items-center gap-2">

                {actions}
                    {exportFileName && (
                        <ConfirmDialog
                            title="Export data?"
                            description={`Download ${filteredRows.length} ${recordLabel}${filteredRows.length === 1 ? '' : 's'
                                } (matching the current filters) as a CSV file.`}
                            confirmLabel="Export"
                            confirmVariant="primary"
                            onConfirm={handleExport}
                            trigger={
                                <Button
                                    variant="outline"
                                    size="sm"
                                    leftIcon={<Download size={15} />}
                                >
                                    Export
                                </Button>
                            }
                        />
                    )}

            </div>

            {/* Right */}

            <div className="flex flex-wrap items-center gap-2">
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
        </div>
    );
}