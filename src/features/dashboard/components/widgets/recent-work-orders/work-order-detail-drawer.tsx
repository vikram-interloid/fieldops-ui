'use client';

import {
    User,
    Phone,
    Mail,
    Calendar,
    Clock,
    Wrench,
    FileText,
    AlertTriangle,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import {
    Dialog,
    DialogContent,
    DialogTitle,
    DialogDescription,
} from '@/components/ui/dialog';
import { cn } from '@/lib/cn';
import { statusVariant, priorityVariant } from '@/features/work-orders/lib/badges';
import { WorkOrderLocationPanel } from '@/features/work-orders/components/work-order-location-panel';
import type { WorkOrder } from '@/features/work-orders/data/work-orders';

/* ─────────────────────────────────────────────────────────────────────────── */
/*  Helpers                                                                    */
/* ─────────────────────────────────────────────────────────────────────────── */

function fmt(date: string | Date | undefined): string {
    if (!date) return '—';
    return new Intl.DateTimeFormat('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
    }).format(new Date(date));
}

function DetailRow({
    icon: Icon,
    label,
    value,
    className,
}: Readonly<{
    icon: React.ElementType;
    label: string;
    value: React.ReactNode;
    className?: string;
}>) {
    if (!value) return null;
    return (
        <div className="flex items-start gap-3 py-2.5 border-b border-[var(--border-subtle)] last:border-0">
            <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--primary-soft)] text-[var(--primary)]">
                <Icon size={14} />
            </div>
            <div className="min-w-0 flex-1">
                <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                    {label}
                </p>
                <p className={cn('mt-0.5 text-sm font-medium text-[var(--text-primary)] break-words', className)}>
                    {value}
                </p>
            </div>
        </div>
    );
}

function SectionLabel({ children }: Readonly<{ children: React.ReactNode }>) {
    return (
        <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            {children}
        </p>
    );
}

/* ─────────────────────────────────────────────────────────────────────────── */
/*  Centered detail modal                                                      */
/* ─────────────────────────────────────────────────────────────────────────── */

type Props = Readonly<{
    order: WorkOrder | null;
    onClose: () => void;
}>;

export function WorkOrderDetailDrawer({ order, onClose }: Props) {
    return (
        <Dialog
            open={!!order}
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
        >
            {order && (
                <DialogContent className="max-w-2xl gap-0 p-0">
                    {/* Header */}
                    <div className="space-y-1 border-b border-[var(--border-subtle)] px-6 py-5 pr-14">
                        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">
                            Work Order
                        </p>
                        <DialogTitle className="text-xl font-bold">
                            {order.workOrderNo}
                        </DialogTitle>
                        <DialogDescription className="sr-only">
                            Work order {order.workOrderNo} details
                        </DialogDescription>
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                            <Badge variant={statusVariant[order.status]}>
                                {order.status}
                            </Badge>
                            <Badge variant={priorityVariant[order.priority]}>
                                {order.priority}
                            </Badge>
                            {order.serviceType && (
                                <Badge variant="neutral">{order.serviceType}</Badge>
                            )}
                        </div>
                    </div>

                    {/* Body */}
                    <div className="max-h-[65vh] overflow-y-auto px-6 py-4">
                        {/* Overdue alert */}
                        {order.status === 'Overdue' && (
                            <div className="mb-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
                                <AlertTriangle size={15} className="shrink-0" />
                                This work order is overdue and requires immediate action.
                            </div>
                        )}

                        {/* Customer section */}
                        <SectionLabel>Customer</SectionLabel>
                        <div className="mb-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-4 py-1">
                            <DetailRow icon={User} label="Customer" value={order.customer} />
                            {order.contactName && (
                                <DetailRow icon={User} label="Contact" value={order.contactName} />
                            )}
                            {order.contactPhone && (
                                <DetailRow
                                    icon={Phone}
                                    label="Phone"
                                    value={
                                        <a
                                            href={`tel:${order.contactPhone}`}
                                            className="text-[var(--primary)] hover:underline"
                                        >
                                            {order.contactPhone}
                                        </a>
                                    }
                                />
                            )}
                            {order.contactEmail && (
                                <DetailRow
                                    icon={Mail}
                                    label="Email"
                                    value={
                                        <a
                                            href={`mailto:${order.contactEmail}`}
                                            className="text-[var(--primary)] hover:underline"
                                        >
                                            {order.contactEmail}
                                        </a>
                                    }
                                />
                            )}
                        </div>

                        {/* Location section — site address + map */}
                        <SectionLabel>Location</SectionLabel>
                        <div className="mb-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-4">
                            <WorkOrderLocationPanel order={order} />
                        </div>

                        {/* Assignment section */}
                        <SectionLabel>Assignment</SectionLabel>
                        <div className="mb-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-4 py-1">
                            <DetailRow icon={User} label="Technician" value={order.technician} />
                            <DetailRow icon={Wrench} label="Service Type" value={order.serviceType} />
                            <DetailRow
                                icon={Clock}
                                label="Estimated Hours"
                                value={order.estimatedHours != null ? `${order.estimatedHours}h` : undefined}
                            />
                        </div>

                        {/* Schedule section */}
                        <SectionLabel>Schedule</SectionLabel>
                        <div className="mb-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-4 py-1">
                            <DetailRow icon={Calendar} label="Created" value={fmt(order.createdAt)} />
                            <DetailRow icon={Calendar} label="Scheduled" value={fmt(order.scheduledDate)} />
                            <DetailRow
                                icon={Calendar}
                                label="Due Date"
                                value={
                                    <span className={order.status === 'Overdue' ? 'text-[var(--danger)]' : ''}>
                                        {fmt(order.due)}
                                    </span>
                                }
                            />
                            {order.resolvedAt && (
                                <DetailRow icon={Calendar} label="Resolved" value={fmt(order.resolvedAt)} />
                            )}
                        </div>

                        {/* Description */}
                        {order.description && (
                            <>
                                <SectionLabel>Description</SectionLabel>
                                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-4 py-3">
                                    <div className="flex gap-3">
                                        <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--primary-soft)] text-[var(--primary)]">
                                            <FileText size={14} />
                                        </div>
                                        <p className="text-sm leading-relaxed text-[var(--text-primary)]">
                                            {order.description}
                                        </p>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="border-t border-[var(--border-subtle)] px-6 py-4">
                        <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                            <span>ID: {order.id}</span>
                            <span
                                className={cn(
                                    'font-semibold',
                                    order.accepted
                                        ? 'text-[var(--success)]'
                                        : 'text-[var(--warning)]',
                                )}
                            >
                                {order.accepted ? '✓ Accepted' : '⏳ Pending Acceptance'}
                            </span>
                        </div>
                    </div>
                </DialogContent>
            )}
        </Dialog>
    );
}
