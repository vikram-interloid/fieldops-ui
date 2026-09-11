'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, GripVertical } from 'lucide-react';

import { Card } from '@/components/ui/card';
import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/cn';
import { useMounted } from '@/hooks/use-mounted';
import { useWorkOrdersStore } from '@/store/work-orders-store';
import { useTechniciansStore } from '@/store/technicians-store';

import {
    WORK_ORDER_STATUSES,
    type WorkOrder,
    type WorkOrderStatus,
} from '@/features/work-orders/data/work-orders';
import {
    priorityVariant,
    statusVariant,
} from '@/features/work-orders/lib/badges';
import { slaRisk } from '../lib/scheduling';
import { SlaRiskChip } from './sla-risk-badge';

const columnAccent: Record<WorkOrderStatus, BadgeVariant> = statusVariant;

function DispatchCard({
    job,
    now,
    onDragStart,
    onDragEnd,
    dragging,
}: {
    job: WorkOrder;
    now: number;
    onDragStart: () => void;
    onDragEnd: () => void;
    dragging: boolean;
}) {
    const setStatus = useWorkOrdersStore((s) => s.setStatus);
    const assign = useWorkOrdersStore((s) => s.assign);
    const technicians = useTechniciansStore((s) => s.items);
    const targets = WORK_ORDER_STATUSES.filter((s) => s !== job.status);

    return (
        <div
            draggable
            onDragStart={(e) => {
                e.dataTransfer.setData('text/plain', job.id);
                e.dataTransfer.effectAllowed = 'move';
                onDragStart();
            }}
            onDragEnd={onDragEnd}
            className={cn(
                'cursor-grab active:cursor-grabbing',
                dragging && 'opacity-40',
            )}
        >
            <Card hover className="p-4">
                <div className="space-y-2">
                <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1 font-medium text-[var(--text-primary)]">
                        <GripVertical
                            size={14}
                            className="text-[var(--text-secondary)]"
                        />
                        {job.workOrderNo}
                    </span>
                    <Badge variant={priorityVariant[job.priority]}>
                        {job.priority}
                    </Badge>
                </div>
                <p className="text-sm text-[var(--text-secondary)]">
                    {job.customer}
                </p>
                <p className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                    {job.technician}
                    {job.accepted && <Badge variant="success">Accepted</Badge>}
                </p>

                {now > 0 && job.status !== 'Completed' && (
                    <SlaRiskChip risk={slaRisk(job, now)} showTime />
                )}

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button
                            className="
                                mt-1 inline-flex items-center gap-1 rounded-lg
                                px-2 py-1 text-xs font-medium text-[var(--primary)]
                                transition-colors
                                hover:bg-[color-mix(in_srgb,var(--primary)_10%,transparent)]
                            "
                        >
                            Actions <ArrowRight size={12} />
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start">
                        <DropdownMenuLabel>Move to</DropdownMenuLabel>
                        {targets.map((status) => (
                            <DropdownMenuItem
                                key={status}
                                onSelect={() => setStatus(job.id, status)}
                            >
                                {status}
                            </DropdownMenuItem>
                        ))}
                        <DropdownMenuSeparator />
                        <DropdownMenuLabel>Assign technician</DropdownMenuLabel>
                        {technicians.slice(0, 6).map((tech) => (
                            <DropdownMenuItem
                                key={tech.id}
                                onSelect={() => assign(job.id, tech.name)}
                            >
                                {tech.name}
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </Card>
        </div>
    );
}

export function DispatchBoard() {
    const mounted = useMounted();
    const items = useWorkOrdersStore((s) => s.items);
    const setStatus = useWorkOrdersStore((s) => s.setStatus);

    const [draggingId, setDraggingId] = useState<string | null>(null);
    const [overStatus, setOverStatus] = useState<WorkOrderStatus | null>(null);

    // Stable reference clock for SLA-risk chips, captured once after mount.
    const [now, setNow] = useState(0);
    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- one-shot clock capture after mount
        setNow(Date.now());
    }, []);

    const drop = (status: WorkOrderStatus, jobId: string) => {
        const job = items.find((wo) => wo.id === jobId);
        if (job && job.status !== status) void setStatus(jobId, status);
        setDraggingId(null);
        setOverStatus(null);
    };

    return (
        <div className="flex h-[calc(100vh-8rem)] min-h-[420px] gap-4 overflow-x-auto pb-2">
            {WORK_ORDER_STATUSES.map((status) => {
                const jobs = items.filter((wo) => wo.status === status);
                const isOver = overStatus === status;
                return (
                    <div
                        key={status}
                        onDragOver={(e) => {
                            e.preventDefault();
                            e.dataTransfer.dropEffect = 'move';
                            if (overStatus !== status) setOverStatus(status);
                        }}
                        onDragLeave={(e) => {
                            if (
                                !e.currentTarget.contains(
                                    e.relatedTarget as Node | null,
                                )
                            ) {
                                setOverStatus((s) => (s === status ? null : s));
                            }
                        }}
                        onDrop={(e) => {
                            e.preventDefault();
                            const id = e.dataTransfer.getData('text/plain');
                            if (id) drop(status, id);
                        }}
                        className={cn(
                            'flex min-w-[15rem] flex-1 flex-col rounded-2xl border transition-colors',
                            isOver
                                ? 'border-[var(--primary)] bg-[color-mix(in_srgb,var(--primary)_6%,var(--surface))]'
                                : 'border-[var(--border-subtle)] bg-[color-mix(in_srgb,var(--text-secondary)_4%,var(--surface))]',
                        )}
                    >
                        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-3 py-2.5">
                            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                                {status}
                            </h3>
                            <Badge variant={columnAccent[status]}>
                                {mounted ? jobs.length : 0}
                            </Badge>
                        </div>

                        <div className="flex-1 space-y-3 overflow-y-auto p-2.5">
                            {!mounted && (
                                <Card className="p-4">
                                    <Skeleton className="h-16 w-full" />
                                </Card>
                            )}
                            {mounted &&
                                jobs.map((job) => (
                                    <DispatchCard
                                        key={job.id}
                                        job={job}
                                        now={now}
                                        dragging={draggingId === job.id}
                                        onDragStart={() => setDraggingId(job.id)}
                                        onDragEnd={() => {
                                            setDraggingId(null);
                                            setOverStatus(null);
                                        }}
                                    />
                                ))}
                            {mounted && jobs.length === 0 && (
                                <div className="rounded-xl border border-dashed border-[var(--border)] py-8 text-center text-xs text-[var(--text-secondary)]">
                                    {isOver ? 'Drop here' : 'No jobs'}
                                </div>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
