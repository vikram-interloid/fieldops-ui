'use client';

import { Search, Download, Trash2, FilterX } from "lucide-react";
import { Button } from "../../button";
import { cn } from "@/lib/cn";

import { ColumnVisibility } from "./column-visibility";
import { FilterViews } from "./filter-views";
import { DataTableToolbarProps } from "../types";

export function DataTableToolbar<T extends object>({
    table,
    actions,
    searchPlaceholder,
    globalFilter,
    selectedCount = 0,
    onGlobalFilterChange,
    onExport,
    onDeleteSelected,
    toolbarEnd,
    views,
    viewsKey,
    columnFilters,
    onApplyView,
}: Readonly<DataTableToolbarProps<T>>) {

    const hasActiveFilters =
        table.getState().columnFilters.length > 0 || Boolean(globalFilter);

    const clearFilters = () => {
        table.resetColumnFilters();
        onGlobalFilterChange?.('');
    };

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 py-2">

            {/* Left: primary action + saved views */}
            <div className="flex flex-wrap items-center gap-2">
                {actions}

                {selectedCount > 0 && onDeleteSelected && (
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={onDeleteSelected}
                        leftIcon={<Trash2 size={15} />}
                        className="text-[var(--danger)]"
                    >
                        Delete ({selectedCount})
                    </Button>
                )}

                {views?.length && viewsKey && onApplyView && (
                    <>
                        <span className="mx-1 hidden h-6 w-px bg-[var(--border)] sm:block" />
                        <FilterViews
                            viewsKey={viewsKey}
                            defaults={views}
                            activeValue={columnFilters ?? []}
                            emptyValue={[]}
                            onApply={(v) => onApplyView((v as never) ?? [])}
                        />
                    </>
                )}

                {hasActiveFilters && (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={clearFilters}
                        leftIcon={<FilterX size={15} />}
                        className="text-[var(--text-secondary)]"
                    >
                        Clear filters
                    </Button>
                )}
            </div>

            {/* Right: search + export + column picker + extras */}
            <div className="flex flex-wrap items-center gap-2">
                {/* Grey outer shell with a white search bar inside */}
                <div
                    className={cn(
                        'flex items-center rounded-xl bg-[var(--surface-secondary)] p-1',
                        'transition-shadow focus-within:ring-2 focus-within:ring-[color-mix(in_srgb,var(--primary)_30%,transparent)]',
                    )}
                >
                    <div className="relative flex h-8 w-full items-center rounded-lg border border-[var(--field-border)] bg-[var(--surface)] px-2.5 shadow-sm sm:w-64">
                        <Search
                            size={15}
                            className="shrink-0 text-[var(--text-secondary)]"
                        />
                        <input
                            value={globalFilter ?? ''}
                            onChange={(e) => onGlobalFilterChange?.(e.target.value)}
                            placeholder={searchPlaceholder ?? 'Search...'}
                            className="h-full w-full bg-transparent pl-2 text-sm text-[var(--text-primary)] outline-none placeholder:text-[var(--text-secondary)]"
                        />
                    </div>
                </div>

                {onExport && (
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={onExport}
                        leftIcon={<Download size={15} />}
                    >
                        Export
                    </Button>
                )}

                <ColumnVisibility table={table} />

                {toolbarEnd}
            </div>
        </div>
    );
}
