'use client';

import { useEffect, useRef } from 'react';
import {
    X,
    MapPin,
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
import { cn } from '@/lib/cn';
import { statusVariant, priorityVariant } from '@/features/work-orders/lib/badges';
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

/* ─────────────────────────────────────────────────────────────────────────── */
/*  Main drawer                                                                */
/* ─────────────────────────────────────────────────────────────────────────── */

type Props = Readonly<{
    order: WorkOrder | null;
    onClose: () => void;
}>;

export function WorkOrderDetailDrawer({ order, onClose }: Props) {
    const drawerRef = useRef<HTMLDivElement>(null);

    /* Close on Escape */
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [onClose]);

    /* Focus trap */
    useEffect(() => {
        if (order) drawerRef.current?.focus();
    }, [order]);

    const show = !!order;

    return (
        <>
            {/* Backdrop */}
            <div
                className={cn(
                    'fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px] transition-opacity duration-300',
                    show ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none',
                )}
                onClick={onClose}
                aria-hidden="true"
            />

            {/* Panel */}
            <div
                ref={drawerRef}
                tabIndex={-1}
                role="dialog"
                aria-modal="true"
                aria-label={`Work order ${order?.workOrderNo ?? ''} details`}
                className={cn(
                    'fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col',
                    'bg-[var(--surface)] shadow-2xl',
                    'outline-none transition-transform duration-300 ease-out',
                    show ? 'translate-x-0' : 'translate-x-full',
                )}
            >
                {order && (
                    <>
                        {/* Header */}
                        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] px-6 py-5">
                            <div className="min-w-0">
                                <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">
                                    Work Order
                                </p>
                                <h2 className="mt-0.5 text-xl font-bold text-[var(--text-primary)]">
                                    {order.workOrderNo}
                                </h2>
                                <div className="mt-2 flex flex-wrap items-center gap-2">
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
                            <button
                                type="button"
                                onClick={onClose}
                                aria-label="Close"
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {/* Body */}
                        <div className="flex-1 overflow-y-auto px-6 py-4">
                            {/* Overdue alert */}
                            {order.status === 'Overdue' && (
                                <div className="mb-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
                                    <AlertTriangle size={15} className="shrink-0" />
                                    This work order is overdue and requires immediate action.
                                </div>
                            )}

                            {/* Customer section */}
                            <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                                Customer
                            </p>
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
                                {order.location && (
                                    <DetailRow icon={MapPin} label="Location" value={order.location} />
                                )}
                            </div>

                            {/* Assignment section */}
                            <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                                Assignment
                            </p>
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
                            <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                                Schedule
                            </p>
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
                                    <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                                        Description
                                    </p>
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
                                <span className={cn(
                                    'font-semibold',
                                    order.accepted ? 'text-[var(--success)]' : 'text-[var(--warning)]',
                                )}>
                                    {order.accepted ? '✓ Accepted' : '⏳ Pending Acceptance'}
                                </span>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </>
    );
}
