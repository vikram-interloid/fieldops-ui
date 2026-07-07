'use client';

import { useState } from 'react';
import { Minus, MoreHorizontal, Pencil, Plus, Trash2 } from 'lucide-react';

import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useInventoryStore } from '@/store/inventory-store';

import type { Part } from '../data/inventory';
import { PartFormDialog } from './part-form-dialog';

export function PartRowActions({ part }: { part: Part }) {
    const [editOpen, setEditOpen] = useState(false);
    const remove = useInventoryStore((s) => s.remove);
    const adjustQuantity = useInventoryStore((s) => s.adjustQuantity);

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <button
                        aria-label="Part actions"
                        className="
                            flex h-8 w-8 items-center justify-center rounded-lg
                            text-[var(--text-secondary)] transition-colors
                            hover:bg-[color-mix(in_srgb,var(--text-secondary)_12%,transparent)]
                            hover:text-[var(--text-primary)]
                        "
                    >
                        <MoreHorizontal size={18} />
                    </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                    <DropdownMenuItem onSelect={() => setEditOpen(true)}>
                        <Pencil size={16} />
                        Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        onSelect={() => adjustQuantity(part.id, 1)}
                    >
                        <Plus size={16} />
                        Stock In (+1)
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        onSelect={() => adjustQuantity(part.id, -1)}
                    >
                        <Minus size={16} />
                        Stock Out (−1)
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <ConfirmDialog
                        title={`Delete ${part.name}?`}
                        description="This part will be permanently removed from inventory."
                        onConfirm={() => remove(part.id)}
                        trigger={
                            <DropdownMenuItem
                                onSelect={(e) => e.preventDefault()}
                                className="text-[var(--danger)] focus:text-[var(--danger)] focus:bg-[color-mix(in_srgb,var(--danger)_10%,transparent)]"
                            >
                                <Trash2 size={16} />
                                Delete
                            </DropdownMenuItem>
                        }
                    />
                </DropdownMenuContent>
            </DropdownMenu>

            <PartFormDialog
                part={part}
                open={editOpen}
                onOpenChange={setEditOpen}
            />
        </>
    );
}
