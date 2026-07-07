'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';

import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useCustomersStore } from '@/store/customers-store';

import type { Customer } from '../data/customers';
import { CustomerFormDialog } from './customer-form-dialog';

export function CustomerRowActions({ customer }: { customer: Customer }) {
    const router = useRouter();
    const [editOpen, setEditOpen] = useState(false);
    const remove = useCustomersStore((s) => s.remove);

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <button
                        aria-label="Customer actions"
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
                    <DropdownMenuItem
                        onSelect={() => router.push(`/customers/${customer.id}`)}
                    >
                        <Eye size={16} />
                        View details
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => setEditOpen(true)}>
                        <Pencil size={16} />
                        Edit
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <ConfirmDialog
                        title={`Delete ${customer.name}?`}
                        description="This customer account will be permanently removed."
                        onConfirm={() => remove(customer.id)}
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

            <CustomerFormDialog
                customer={customer}
                open={editOpen}
                onOpenChange={setEditOpen}
            />
        </>
    );
}
