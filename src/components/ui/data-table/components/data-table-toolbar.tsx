'use client';

import { Search } from "lucide-react";
import { Input } from "../../input";

import { ColumnVisibility } from "./column-visibility";
import { DataTableToolbarProps } from "../types";

export function DataTableToolbar<T extends object>({
    table,
    actions,
    searchPlaceholder,
    globalFilter,
    filteredRowCount,
    selectedCount,
    onGlobalFilterChange,
    onExport,
}: Readonly<DataTableToolbarProps<T>>) {
    
    const setGlobalFilter = (event: any) => {
        return true
    }
        
    return (
        <div className="flex flex-wrap items-center justify-between gap-3">

            {/* Left */}

            <div className="flex flex-wrap items-center gap-2">

                {actions}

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