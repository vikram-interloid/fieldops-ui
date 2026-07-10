'use client';

import { useState } from 'react';
import {
    CheckCircle2,
    Eye,
    MoreHorizontal,
    PlayCircle,
    Pencil,
    Trash2,
} from 'lucide-react';

import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useWorkOrdersStore } from '@/store/work-orders-store';

import type { WorkOrder } from '../data/work-orders';
import { WorkOrderFormDialog } from './work-order-form-dialog';
import { WorkOrderDetailDialog } from './work-order-detail-dialog';

export function WorkOrderRowActions({ workOrder }: { workOrder: WorkOrder }) {
    const [editOpen, setEditOpen] = useState(false);
    const [detailOpen, setDetailOpen] = useState(false);
    const setStatus = useWorkOrdersStore((s) => s.setStatus);
    const remove = useWorkOrdersStore((s) => s.remove);

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <button
                        aria-label="Row actions"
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
                    <DropdownMenuLabel>{workOrder.id}</DropdownMenuLabel>
                    <DropdownMenuItem onSelect={() => setDetailOpen(true)}>
                        <Eye size={16} />
                        View details
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => setEditOpen(true)}>
                        <Pencil size={16} />
                        Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        onSelect={() =>
                            setStatus(workOrder.id, 'In Progress')
                        }
                    >
                        <PlayCircle size={16} />
                        Mark In Progress
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        onSelect={() => setStatus(workOrder.id, 'Completed')}
                    >
                        <CheckCircle2 size={16} />
                        Mark Completed
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <ConfirmDialog
                        title={`Delete ${workOrder.id}?`}
                        description="This work order will be permanently removed."
                        onConfirm={() => remove(workOrder.id)}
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

            <WorkOrderFormDialog
                workOrder={workOrder}
                open={editOpen}
                onOpenChange={setEditOpen}
            />

            <WorkOrderDetailDialog
                workOrderId={workOrder.id}
                open={detailOpen}
                onOpenChange={setDetailOpen}
            />
        </>
    );
}
