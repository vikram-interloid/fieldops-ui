'use client';

import { useEffect, useMemo, useState } from 'react';
import type { Column, Table } from '@tanstack/react-table';
import {
    Check,
    ChevronDown,
    Columns3,
    type LucideIcon,
    Search,
    SlidersHorizontal,
    TableProperties,
    X,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/cn';
import { getRelationTableLabel } from '../utils/include-utils';

/** Readable label for a column in the picker. */
function columnLabel(column: {
    id: string;
    columnDef: { header?: unknown; meta?: { columnLabel?: string } };
}): string {
    const meta = column.columnDef.meta?.columnLabel;
    if (meta) return meta;
    const header = column.columnDef.header;
    const raw = typeof header === 'string' && header.trim() ? header : column.id;
    return raw
        .replace(/_/g, ' ')
        .replace(/([a-z])([A-Z])/g, '$1 $2')
        .replace(/\b([a-z])/g, (char) => char.toUpperCase());
}

/** Strips redundant table prefix (e.g. "Customer City" -> "City") when shown under table group */
function cleanFieldLabel<T>(column: Column<T, unknown>, tableLabel: string): string {
    const raw = columnLabel(column);
    const regex = new RegExp(`^${tableLabel}\\s+`, 'i');
    if (regex.test(raw)) {
        return raw.replace(regex, '');
    }
    return raw;
}

/** A single show/hide row — one button, one click, no nested controls. */
function ColumnToggle<T>({
    column,
    label,
    disableHide = false,
}: {
    column: Column<T, unknown>;
    label?: string;
    disableHide?: boolean;
}) {
    const visible = column.getIsVisible();
    const isDisabled = visible && disableHide;

    return (
        <button
            type="button"
            disabled={isDisabled}
            onClick={() => {
                if (isDisabled) return;
                column.toggleVisibility(!visible);
            }}
            title={
                isDisabled
                    ? 'At least one column must remain visible'
                    : visible
                      ? `Hide ${label ?? columnLabel(column)}`
                      : `Show ${label ?? columnLabel(column)}`
            }
            className={cn(
                'flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-xs font-medium transition-colors',
                isDisabled
                    ? 'cursor-not-allowed opacity-60 text-(--text-muted)'
                    : 'text-(--text-primary) hover:bg-(--surface-hover)',
            )}
        >
            <span
                className={cn(
                    'flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors',
                    visible
                        ? 'border-primary bg-primary text-white shadow-xs'
                        : 'border-(--border) bg-surface',
                )}
            >
                {visible && <Check size={11} strokeWidth={2.5} />}
            </span>
            <span className="truncate">{label ?? columnLabel(column)}</span>
            {isDisabled && (
                <span className="ml-auto text-[10px] font-normal text-(--text-muted)">
                    Required
                </span>
            )}
        </button>
    );
}

/**
 * Collapsible table accordion matching sidebar child-nav accordion style.
 * Used for both the main/base table columns and extended/related table columns.
 */
function TableAccordion<T>({
    tableName,
    columns,
    icon: Icon = TableProperties,
    defaultOpen,
    isRelation = false,
    isHideDisabled,
}: {
    tableName: string;
    columns: Column<T, unknown>[];
    icon?: LucideIcon;
    defaultOpen?: boolean;
    isRelation?: boolean;
    isHideDisabled?: (col: Column<T, unknown>) => boolean;
}) {
    const hasActiveField = columns.some((col) => col.getIsVisible());
    const [isOpen, setIsOpen] = useState(defaultOpen ?? hasActiveField);
    const activeCount = columns.filter((col) => col.getIsVisible()).length;

    // Auto-expand when a field inside this table becomes active or when defaultOpen changes
    useEffect(() => {
        if (defaultOpen !== undefined) {
            setIsOpen(defaultOpen);
        } else if (hasActiveField) {
            setIsOpen(true);
        }
    }, [hasActiveField, defaultOpen]);

    return (
        <div className="relative my-0.5">
            {/* Parent table row button with chevron */}
            <button
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
                className={cn(
                    'group/parent flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors text-left',
                    hasActiveField
                        ? 'bg-(--primary-soft) text-primary font-semibold'
                        : 'text-(--text-primary) hover:bg-(--surface-hover)',
                )}
            >
                <div className="flex items-center gap-2 min-w-0">
                    <Icon
                        size={14}
                        className={cn(
                            'shrink-0 transition-colors',
                            hasActiveField
                                ? 'text-primary'
                                : 'text-(--text-muted) group-hover/parent:text-(--text-primary)',
                        )}
                    />
                    <span className="truncate">{tableName}</span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 pl-1">
                    {activeCount > 0 ? (
                        <span className="rounded-full bg-primary/15 text-primary px-1.5 py-0.2 text-[10px] font-semibold">
                            {activeCount} active
                        </span>
                    ) : (
                        <span className="text-[10px] text-(--text-muted)">
                            {columns.length}
                        </span>
                    )}
                    <ChevronDown
                        size={14}
                        className={cn(
                            'transition-transform duration-200 ease-out',
                            hasActiveField
                                ? 'text-primary'
                                : 'text-(--text-muted) group-hover/parent:text-(--text-primary)',
                            isOpen ? 'rotate-180' : 'rotate-0',
                        )}
                    />
                </div>
            </button>

            {/* Collapsible Children with Sidebar-like animated CSS Grid */}
            <div
                className={cn(
                    'grid transition-all duration-200 ease-in-out',
                    isOpen
                        ? 'grid-rows-[1fr] opacity-100'
                        : 'grid-rows-[0fr] opacity-0 pointer-events-none',
                )}
            >
                <div className="overflow-hidden">
                    <div className="ml-3 border-l border-(--border-subtle) pl-2.5 my-1 space-y-0.5">
                        {columns.map((column) => (
                            <ColumnToggle
                                key={column.id}
                                column={column}
                                disableHide={isHideDisabled?.(column)}
                                label={
                                    isRelation
                                        ? cleanFieldLabel(column, tableName)
                                        : undefined
                                }
                            />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

/**
 * "Columns" command that opens a checkbox list to show/hide columns.
 * Both base table columns and extended/related table columns are grouped
 * into collapsible accordion categories matching sidebar child navigation.
 */
export function ColumnVisibility<T>({
    table,
    recordLabel,
}: {
    table: Table<T>;
    recordLabel?: string;
}) {
    const hideable = table
        .getAllLeafColumns()
        .filter((c) => c.getCanHide() && c.id !== '__select' && c.id !== 'select');

    const base = hideable.filter((c) => !c.columnDef.meta?.relation);
    const relations = hideable.filter((c) => c.columnDef.meta?.relation);

    const totalVisibleCount = hideable.filter((c) => c.getIsVisible()).length;
    const baseVisibleCount = base.filter((c) => c.getIsVisible()).length;

    // A visible column cannot be deselected if it's the last visible column in the table,
    // or if it's the last visible base column in the main table.
    const isHideDisabled = (col: Column<T, unknown>) => {
        if (!col.getIsVisible()) return false;
        if (totalVisibleCount <= 1) return true;
        if (!col.columnDef.meta?.relation && baseVisibleCount <= 1) return true;
        return false;
    };

    const baseTableName = recordLabel
        ? recordLabel
              .replace(/[-_]/g, ' ')
              .replace(/\b\w/g, (char) => char.toUpperCase())
        : 'Main Table';

    // Group relations by parent table name
    const relationGroups = useMemo(() => {
        const groups = new Map<string, Column<T, unknown>[]>();
        for (const col of relations) {
            const tableName = getRelationTableLabel({
                id: col.id,
                meta: col.columnDef.meta,
            });
            const existing = groups.get(tableName) ?? [];
            existing.push(col);
            groups.set(tableName, existing);
        }
        return Array.from(groups.entries());
    }, [relations]);

    const [search, setSearch] = useState('');
    const q = search.trim().toLowerCase();

    const filteredBase = useMemo(() => {
        if (!q) return base;
        return base.filter((c) => columnLabel(c).toLowerCase().includes(q));
    }, [base, q]);

    const filteredRelationGroups = useMemo(() => {
        if (!q) return relationGroups;
        return relationGroups
            .map(([tableName, groupColumns]) => {
                const matchingCols = groupColumns.filter(
                    (col) =>
                        cleanFieldLabel(col, tableName).toLowerCase().includes(q) ||
                        tableName.toLowerCase().includes(q),
                );
                return [tableName, matchingCols] as [string, Column<T, unknown>[]];
            })
            .filter(([, cols]) => cols.length > 0);
    }, [relationGroups, q]);

    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<SlidersHorizontal size={14} />}
                >
                    Columns
                </Button>
            </PopoverTrigger>
            <PopoverContent
                align="end"
                className="w-96 sm:w-[28rem] rounded-xl border border-(--border) bg-surface p-3.5 shadow-xl"
            >
                <div className="mb-2.5 flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-(--text-secondary)">
                        Toggle Columns
                    </p>
                    <span className="rounded-full bg-(--surface-secondary) px-2 py-0.5 text-[11px] font-medium text-(--text-muted)">
                        {totalVisibleCount} of {hideable.length} visible
                    </span>
                </div>

                {hideable.length > 6 && (
                    <div className="relative mb-2.5">
                        <Search
                            size={14}
                            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-(--text-muted)"
                        />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Filter columns..."
                            className="h-8.5 w-full rounded-lg border border-(--border) bg-surface pl-8 pr-7 text-xs text-(--text-primary) placeholder:text-(--text-muted) outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                        />
                        {search && (
                            <button
                                type="button"
                                aria-label="Clear filter"
                                onClick={() => setSearch('')}
                                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-(--text-muted) hover:text-(--text-primary)"
                            >
                                <X size={13} />
                            </button>
                        )}
                    </div>
                )}

                <div className="max-h-[30rem] space-y-1 overflow-y-auto pr-1">
                    {filteredBase.length > 0 && (
                        <TableAccordion
                            tableName={baseTableName}
                            columns={filteredBase}
                            defaultOpen={Boolean(q) || true}
                            icon={Columns3}
                            isRelation={false}
                            isHideDisabled={isHideDisabled}
                        />
                    )}

                    {filteredRelationGroups.length > 0 && (
                        <>
                            <div className="my-2 h-px bg-(--border-subtle)" />
                            <p className="px-2 pb-1 text-[0.7rem] font-semibold uppercase tracking-wider text-(--text-secondary)">
                                Extended Tables
                            </p>
                            {filteredRelationGroups.map(([tableName, groupColumns]) => (
                                <TableAccordion
                                    key={tableName}
                                    tableName={tableName}
                                    columns={groupColumns}
                                    icon={TableProperties}
                                    defaultOpen={Boolean(q)}
                                    isRelation={true}
                                    isHideDisabled={isHideDisabled}
                                />
                            ))}
                        </>
                    )}

                    {filteredBase.length === 0 && filteredRelationGroups.length === 0 && (
                        <div className="py-6 text-center text-xs text-(--text-muted)">
                            No columns match &quot;{search}&quot;
                        </div>
                    )}
                </div>
            </PopoverContent>
        </Popover>
    );
}
