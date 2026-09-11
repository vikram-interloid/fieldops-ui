'use client';

import { useEffect, useMemo, useState } from 'react';
import { GripVertical, Inbox, TriangleAlert } from 'lucide-react';

import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/cn';
import { useWorkOrdersStore } from '@/store/work-orders-store';
import { useTechniciansStore } from '@/store/technicians-store';
import type {
    WorkOrder,
    WorkOrderPriority,
} from '@/features/work-orders/data/work-orders';

import {
    buildTimeline,
    type SlaRiskTier,
    type TimelineSegment,
} from '../lib/scheduling';

/** Solid block fill per priority. */
const priorityFill: Record<WorkOrderPriority, string> = {
    Low: 'bg-[color-mix(in_srgb,var(--text-secondary)_35%,var(--surface))] text-[var(--text-primary)]',
    Medium: 'bg-[color-mix(in_srgb,var(--primary)_30%,var(--surface))] text-[var(--text-primary)]',
    High: 'bg-[color-mix(in_srgb,var(--warning)_40%,var(--surface))] text-[var(--text-primary)]',
    Critical: 'bg-[color-mix(in_srgb,var(--danger)_45%,var(--surface))] text-[var(--text-primary)]',
};

/** Ring highlight for at-risk / breached SLA. */
const slaRing: Partial<Record<SlaRiskTier, string>> = {
    breached: 'ring-2 ring-[var(--danger)]',
    critical: 'ring-2 ring-[var(--danger)]',
    atRisk: 'ring-1 ring-[var(--warning)]',
};

function hourLabel(h: number): string {
    const hh = Math.floor(h);
    const suffix = hh >= 12 ? 'pm' : 'am';
    const display = hh % 12 === 0 ? 12 : hh % 12;
    return `${display}${suffix}`;
}

export function TimelineBoard() {
    const items = useWorkOrdersStore((s) => s.items);
    const assign = useWorkOrdersStore((s) => s.assign);
    const technicians = useTechniciansStore((s) => s.items);

    const [now, setNow] = useState(0);
    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- one-shot clock capture after mount
        setNow(Date.now());
    }, []);

    const [draggingId, setDraggingId] = useState<string | null>(null);
    const [overTech, setOverTech] = useState<string | null>(null);

    const timeline = useMemo(
        () => buildTimeline(items, technicians, now),
        [items, technicians, now],
    );

    const span = timeline.shiftEnd - timeline.shiftStart;
    const hours = Array.from({ length: span + 1 }, (_, i) => timeline.shiftStart + i);

    const drop = (technicianName: string, orderId: string) => {
        const order = items.find((o) => o.id === orderId);
        if (order && order.technician !== technicianName) {
            void assign(orderId, technicianName);
        }
        setDraggingId(null);
        setOverTech(null);
    };

    if (now === 0) {
        return (
            <Card className="p-4">
                <Skeleton className="h-[420px] w-full" />
            </Card>
        );
    }

    const startDrag = (e: React.DragEvent, order: WorkOrder) => {
        e.dataTransfer.setData('text/plain', order.id);
        e.dataTransfer.effectAllowed = 'move';
        setDraggingId(order.id);
    };

    const segmentStyle = (seg: TimelineSegment) => {
        const left = ((seg.startHour - timeline.shiftStart) / span) * 100;
        const rawWidth = (seg.durationH / span) * 100;
        // Clamp so an overflowing block stays inside the lane.
        const width = Math.min(rawWidth, 100 - left);
        return { left: `${Math.max(0, left)}%`, width: `${Math.max(2, width)}%` };
    };

    return (
        <div className="space-y-4">
            {/* Backlog rail */}
            <Card className="p-3">
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                    <Inbox size={15} className="text-[var(--text-secondary)]" />
                    Unassigned backlog
                    <Badge variant="neutral">{timeline.backlog.length}</Badge>
                    <span className="ml-auto text-xs font-normal text-[var(--text-secondary)]">
                        Drag a job onto a technician lane to assign it
                    </span>
                </div>
                {timeline.backlog.length === 0 ? (
                    <p className="py-2 text-center text-xs text-[var(--text-secondary)]">
                        Nothing unassigned.
                    </p>
                ) : (
                    <div className="flex gap-2 overflow-x-auto pb-1">
                        {timeline.backlog.map(({ order, sla }) => (
                            <div
                                key={order.id}
                                draggable
                                onDragStart={(e) => startDrag(e, order)}
                                onDragEnd={() => {
                                    setDraggingId(null);
                                    setOverTech(null);
                                }}
                                className={cn(
                                    'flex shrink-0 cursor-grab items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-secondary)] px-2.5 py-1.5 text-xs active:cursor-grabbing',
                                    priorityFill[order.priority],
                                    slaRing[sla.tier],
                                    draggingId === order.id && 'opacity-40',
                                )}
                                title={`${order.customer} · ${order.priority} · SLA ${sla.label}`}
                            >
                                <GripVertical size={12} className="opacity-60" />
                                <span className="font-semibold">
                                    {order.workOrderNo}
                                </span>
                                <span className="opacity-80">
                                    {order.estimatedHours ?? 1}h
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </Card>

            {/* Timeline grid */}
            <Card className="overflow-hidden p-0">
                {/* Hour ruler */}
                <div className="flex border-b border-[var(--border-subtle)] bg-[var(--surface-secondary)]">
                    <div className="w-44 shrink-0 border-r border-[var(--border-subtle)] px-3 py-2 text-xs font-semibold text-[var(--text-secondary)]">
                        Technician
                    </div>
                    <div className="relative flex-1">
                        <div className="flex">
                            {hours.slice(0, -1).map((h) => (
                                <div
                                    key={h}
                                    className="flex-1 border-r border-[var(--border-subtle)] px-1 py-2 text-[10px] text-[var(--text-secondary)]"
                                >
                                    {hourLabel(h)}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Lanes */}
                <div className="max-h-[calc(100vh-20rem)] min-h-[300px] overflow-y-auto">
                    {timeline.lanes.map((lane) => {
                        const isOver = overTech === lane.technician.name;
                        return (
                            <div
                                key={lane.technician.id}
                                className="flex border-b border-[var(--border-subtle)] last:border-b-0"
                            >
                                {/* Lane label */}
                                <div className="w-44 shrink-0 border-r border-[var(--border-subtle)] px-3 py-2.5">
                                    <div className="truncate text-sm font-medium text-[var(--text-primary)]">
                                        {lane.technician.name}
                                    </div>
                                    <div className="mt-0.5 flex items-center gap-1.5">
                                        <span className="text-[11px] text-[var(--text-secondary)]">
                                            {lane.bookedHours}h · {lane.technician.status}
                                        </span>
                                        {lane.overbooked && (
                                            <span
                                                className="flex items-center gap-0.5 text-[10px] font-medium text-[var(--danger)]"
                                                title="Scheduled beyond shift capacity"
                                            >
                                                <TriangleAlert size={11} />
                                                Over
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Lane track (drop target) */}
                                <div
                                    onDragOver={(e) => {
                                        e.preventDefault();
                                        e.dataTransfer.dropEffect = 'move';
                                        if (overTech !== lane.technician.name)
                                            setOverTech(lane.technician.name);
                                    }}
                                    onDragLeave={(e) => {
                                        if (
                                            !e.currentTarget.contains(
                                                e.relatedTarget as Node | null,
                                            )
                                        )
                                            setOverTech((t) =>
                                                t === lane.technician.name
                                                    ? null
                                                    : t,
                                            );
                                    }}
                                    onDrop={(e) => {
                                        e.preventDefault();
                                        const id =
                                            e.dataTransfer.getData('text/plain');
                                        if (id) drop(lane.technician.name, id);
                                    }}
                                    className={cn(
                                        'relative min-h-[52px] flex-1 transition-colors',
                                        isOver &&
                                            'bg-[color-mix(in_srgb,var(--primary)_8%,transparent)]',
                                    )}
                                >
                                    {/* Hour gridlines */}
                                    <div className="pointer-events-none absolute inset-0 flex">
                                        {hours.slice(0, -1).map((h) => (
                                            <div
                                                key={h}
                                                className="flex-1 border-r border-[var(--border-subtle)]"
                                            />
                                        ))}
                                    </div>

                                    {/* Job blocks */}
                                    {lane.segments.map((seg) => (
                                        <div
                                            key={seg.order.id}
                                            draggable
                                            onDragStart={(e) =>
                                                startDrag(e, seg.order)
                                            }
                                            onDragEnd={() => {
                                                setDraggingId(null);
                                                setOverTech(null);
                                            }}
                                            style={segmentStyle(seg)}
                                            title={`${seg.order.workOrderNo} · ${seg.order.customer} · ${seg.durationH}h · SLA ${seg.sla.label}`}
                                            className={cn(
                                                'absolute top-1.5 bottom-1.5 flex cursor-grab items-center gap-1 overflow-hidden rounded-md px-2 text-[11px] font-medium shadow-sm active:cursor-grabbing',
                                                priorityFill[seg.order.priority],
                                                slaRing[seg.sla.tier],
                                                seg.overflow &&
                                                    'border-r-2 border-dashed border-[var(--danger)]',
                                                draggingId === seg.order.id &&
                                                    'opacity-40',
                                            )}
                                        >
                                            <span className="truncate">
                                                {seg.order.workOrderNo}
                                            </span>
                                        </div>
                                    ))}

                                    {lane.segments.length === 0 && (
                                        <div className="pointer-events-none flex h-[52px] items-center px-3 text-[11px] text-[var(--text-secondary)]">
                                            {isOver ? 'Drop to assign' : 'No jobs'}
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </Card>
        </div>
    );
}
