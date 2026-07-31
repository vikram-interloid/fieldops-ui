'use client';

import type { Column, Table } from '@tanstack/react-table';
import { Check, SlidersHorizontal } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/cn';

/** Readable label for a column in the picker. */
function columnLabel(column: {
    id: string;
    columnDef: { header?: unknown; meta?: { columnLabel?: string } };
}): string {
    const meta = column.columnDef.meta?.columnLabel;
    if (meta) return meta;
    const header = column.columnDef.header;
    if (typeof header === 'string' && header.trim()) return header;
    return column.id;
}

/** A single show/hide row — one button, one click, no nested controls. */
function ColumnToggle<T>({ column }: { column: Column<T, unknown> }) {
    const visible = column.getIsVisible();
    return (
        <button
            type="button"
            onClick={() => column.toggleVisibility(!visible)}
            className="flex w-full items-center gap-2 rounded-md px-1.5 py-1.5 text-left text-sm text-[var(--text-primary)] hover:bg-[color-mix(in_srgb,var(--primary)_6%,transparent)]"
        >
            <span
                className={cn(
                    'flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors',
                    visible
                        ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                        : 'border-[var(--border)]',
                )}
            >
                {visible && <Check size={12} />}
            </span>
            <span className="truncate">{columnLabel(column)}</span>
        </button>
    );
}

/**
 * "Columns" command that opens a checkbox list to show/hide columns. Relation
 * columns (meta.relation) are grouped under a separator so users can pull in
 * related-entity info on demand.
 */
export function ColumnVisibility<T>({ table }: { table: Table<T> }) {
    const hideable = table
        .getAllLeafColumns()
        .filter((c) => c.getCanHide() && c.id !== '__select');

    const base = hideable.filter((c) => !c.columnDef.meta?.relation);
    const relations = hideable.filter((c) => c.columnDef.meta?.relation);

    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button 
                variant="outline"
                size="sm"
                leftIcon={<SlidersHorizontal size={15} />}
                >
                    Columns
                </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-60">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
                    Columns
                </p>
                <div className="max-h-72 space-y-0.5 overflow-y-auto">
                    {base.map((column) => (
                        <ColumnToggle key={column.id} column={column} />
                    ))}

                    {relations.length > 0 && (
                        <>
                            <div className="my-1.5 h-px bg-[var(--border-subtle)]" />
                            <p className="px-1.5 pb-1 text-[0.7rem] font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
                                Related info
                            </p>
                            {relations.map((column) => (
                                <ColumnToggle
                                    key={column.id}
                                    column={column}
                                />
                            ))}
                        </>
                    )}
                </div>
            </PopoverContent>
        </Popover>
    );
}
