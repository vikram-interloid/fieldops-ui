'use client';

import { useEffect, useState } from 'react';
import {
    ArrowRightCircle,
    Building2,
    CheckCircle2,
    ClipboardList,
    MapPin,
    Pencil,
    PlusCircle,
    Users,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { EditCaseDrawer } from './edit-case-drawer';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/cn';
import { casesService, type CaseDetail } from '@/services/cases.service';
import {
    EventTimeline,
    type EventMeta,
} from '@/features/shared/history/event-timeline';
import { priorityVariant } from '@/features/work-orders/lib/badges';
import { caseStatusVariant } from '../lib/badges';
import type { WorkOrderPriority } from '@/features/work-orders/data/work-orders';

const STEPS = ['New', 'In Review', 'Converted'] as const;

function stepIndex(status: string): number {
    if (status === 'Converted') return 2;
    if (status === 'In Review') return 1;
    return 0; // New (and Rejected, shown as its own alert)
}

const EVENT_META: Record<string, EventMeta> = {
    created: { icon: PlusCircle, label: () => 'Case created' },
    status_changed: {
        icon: ClipboardList,
        label: (e) => `Status changed${e.from ? ` from ${e.from}` : ''} to ${e.to}`,
    },
    operator_interest: {
        icon: Users,
        label: (e) => `Operator expressed interest: ${e.to}`,
    },
    operator_assigned: {
        icon: Building2,
        label: (e) => `Operator assigned: ${e.to}`,
    },
    converted: {
        icon: ArrowRightCircle,
        label: () => 'Converted to work order',
    },
    updated: { icon: Pencil, label: () => 'Details updated' },
};

function Stepper({ status }: { status: string }) {
    const rejected = status === 'Rejected';
    const active = stepIndex(status);
    return (
        <div className="flex items-center">
            {STEPS.map((label, i) => {
                const done = !rejected && i < active;
                const current = !rejected && i === active;
                return (
                    <div key={label} className="flex flex-1 items-center last:flex-none">
                        <div className="flex flex-col items-center gap-1.5">
                            <div
                                className={cn(
                                    'flex h-9 w-9 items-center justify-center rounded-full border-2 text-sm font-semibold',
                                    done &&
                                        'border-[var(--primary)] bg-[var(--primary)] text-white',
                                    current &&
                                        'border-[var(--primary)] text-[var(--primary)] ring-4 ring-[color-mix(in_srgb,var(--primary)_18%,transparent)]',
                                    !done &&
                                        !current &&
                                        'border-[var(--border)] text-[var(--text-secondary)]',
                                )}
                            >
                                {done ? <CheckCircle2 size={18} /> : i + 1}
                            </div>
                            <span
                                className={cn(
                                    'text-xs font-medium',
                                    current
                                        ? 'text-[var(--text-primary)]'
                                        : 'text-[var(--text-secondary)]',
                                )}
                            >
                                {label}
                            </span>
                        </div>
                        {i < STEPS.length - 1 && (
                            <div
                                className={cn(
                                    'mx-2 h-0.5 flex-1 rounded-full',
                                    !rejected && i < active
                                        ? 'bg-[var(--primary)]'
                                        : 'bg-[var(--border)]',
                                )}
                            />
                        )}
                    </div>
                );
            })}
        </div>
    );
}

function Field({ label, value }: { label: string; value?: string }) {
    return (
        <div>
            <p className="text-xs text-[var(--text-secondary)]">{label}</p>
            <p className="text-sm font-medium text-[var(--text-primary)]">
                {value || '—'}
            </p>
        </div>
    );
}

export function CaseDetailDialog({
    caseId,
    caseNo,
    open,
    onOpenChange,
}: Readonly<{
    caseId: string;
    open: boolean;
    caseNo: string;
    onOpenChange: (open: boolean) => void;
}>) {
    const [detail, setDetail] = useState<CaseDetail | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleOpenChange = (val: boolean) => {
        if (val) {
            setLoading(true);
            setError(null);
            setDetail(null);
        }
        onOpenChange(val);
    };

    useEffect(() => {
        if (!open) return;
        let alive = true;
        casesService
            .getDetail(caseId)
            .then((d) => alive && setDetail(d))
            .catch(
                (e) =>
                    alive &&
                    setError(e instanceof Error ? e.message : 'Failed to load'),
            )
            .finally(() => alive && setLoading(false));
        return () => {
            alive = false;
        };
    }, [open, caseId]);
    
    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
                <DialogHeader>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <DialogTitle className="flex flex-wrap items-center gap-2">
                            Case {caseNo}
                            {detail && (
                                <>
                                    <Badge variant={caseStatusVariant[detail.status]}>
                                        {detail.status}
                                    </Badge>
                                    <Badge
                                        variant={
                                            priorityVariant[
                                                detail.priority as WorkOrderPriority
                                            ]
                                        }
                                    >
                                        {detail.priority}
                                    </Badge>
                                </>
                            )}
                        </DialogTitle>
                        {detail && detail.status !== 'Converted' && detail.status !== 'Rejected' && (
                            <EditCaseDrawer
                                caseItem={{
                                    id: detail.id,
                                    caseNo: detail.caseNo,
                                    customerName: detail.customerName ?? '',
                                    subject: detail.subject,
                                    description: detail.description,
                                    serviceType: detail.serviceType as 'Installation' | 'Repair' | 'Maintenance' | 'Inspection' | 'Emergency',
                                    priority: detail.priority as 'Low' | 'Medium' | 'High' | 'Critical',
                                    location: detail.location,
                                    status: detail.status,
                                    createdAt: detail.createdAt,
                                    interestedOperatorIds: [],
                                }}
                                trigger={
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        leftIcon={<Pencil size={13} />}
                                    >
                                        Edit case
                                    </Button>
                                }
                                onSuccess={(updated) => {
                                    setDetail((prev) =>
                                        prev
                                            ? {
                                                  ...prev,
                                                  subject: updated.subject,
                                                  description: updated.description,
                                                  serviceType: updated.serviceType,
                                                  priority: updated.priority,
                                                  location: updated.location,
                                              }
                                            : prev,
                                    );
                                }}
                            />
                        )}
                    </div>
                    <DialogDescription>
                        {detail?.subject ?? 'Progress and full history.'}
                    </DialogDescription>
                </DialogHeader>

                {loading && (
                    <div className="space-y-4">
                        <Skeleton className="h-16 w-full" />
                        <Skeleton className="h-40 w-full" />
                    </div>
                )}
                {error && <p className="text-sm text-[var(--danger)]">{error}</p>}

                {detail && !loading && (
                    <div className="space-y-6">
                        <div className="rounded-xl border border-[var(--border-subtle)] bg-[color-mix(in_srgb,var(--text-secondary)_4%,var(--surface))] p-5">
                            <Stepper status={detail.status} />
                            {detail.status === 'Rejected' && (
                                <p className="mt-3 text-center text-sm font-medium text-[var(--danger)]">
                                    This case was rejected.
                                </p>
                            )}
                        </div>

                        <p className="text-sm text-[var(--text-secondary)]">
                            {detail.description}
                        </p>

                        <div className="grid grid-cols-2 gap-4">
                            <Field label="Customer" value={detail.customerName} />
                            <Field label="Service type" value={detail.serviceType} />
                            <div className="col-span-2 flex items-start gap-2">
                                <MapPin
                                    size={16}
                                    className="mt-0.5 shrink-0 text-[var(--text-secondary)]"
                                />
                                <Field label="Location" value={detail.location} />
                            </div>
                            <Field label="Operator" value={detail.operatorName ?? 'Not available'} />
                            <div>
                                <p className="text-xs text-[var(--text-secondary)]">
                                    Work order
                                </p>
                                {detail.workOrderNo? (
                                    <p className="flex items-center gap-1 text-sm font-medium">
                                        {detail.workOrderNo}
                                    </p>
                                ) : (
                                    <p className="text-sm font-medium text-[var(--text-primary)]">
                                       Not available 
                                    </p>
                                )}
                            </div>
                        </div>

                        <div>
                            <h3 className="mb-3 text-sm font-semibold text-[var(--text-primary)]">
                                History
                            </h3>
                            <EventTimeline events={detail.events} meta={EVENT_META} />
                        </div>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
