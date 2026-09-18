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
            className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-hover)]"
        >
            <span
                className={cn(
                    'flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors',
                    visible
                        ? 'border-[var(--primary)] bg-[var(--primary)] text-white shadow-xs'
                        : 'border-[var(--border)] bg-[var(--surface)]',
                )}
            >
                {visible && <Check size={11} strokeWidth={2.5} />}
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
        .filter((c) => c.getCanHide() && c.id !== '__select' && c.id !== 'select');

    const base = hideable.filter((c) => !c.columnDef.meta?.relation);
    const relations = hideable.filter((c) => c.columnDef.meta?.relation);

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
            <PopoverContent align="end" className="w-64 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 shadow-lg">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                    Toggle columns
                </p>
                <div className="max-h-72 space-y-0.5 overflow-y-auto pr-0.5">
                    {base.map((column) => (
                        <ColumnToggle key={column.id} column={column} />
                    ))}

                    {relations.length > 0 && (
                        <>
                            <div className="my-2 h-px bg-[var(--border-subtle)]" />
                            <p className="px-2 pb-1 text-[0.7rem] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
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
