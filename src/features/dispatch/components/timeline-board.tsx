import { useEffect, useMemo, useState } from 'react';
import {
    ChevronDown,
    Clock,
    Filter,
    GripVertical,
    Inbox,
    Search,
    Star,
    TriangleAlert,
} from 'lucide-react';

import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { OrgAvatar } from '@/components/ui/org-avatar';
import { UserAvatar } from '@/components/ui/user-avatar';
import { cn } from '@/lib/cn';
import { useWorkOrdersStore } from '@/store/work-orders-store';
import { useTechniciansStore } from '@/store/technicians-store';
import { getCustomerLogo } from '@/features/customers/data/customers';
import type {
    WorkOrder,
    WorkOrderPriority,
} from '@/features/work-orders/data/work-orders';

import {
    buildTimeline,
    type SlaRiskTier,
    type TimelineSegment,
} from '../lib/scheduling';

/** Solid block fill per priority with subtle border. */
const priorityFill: Record<WorkOrderPriority, string> = {
    Low: 'bg-[color-mix(in_srgb,var(--text-secondary)_25%,var(--surface))] border border-(--border-subtle) text-(--text-primary)',
    Medium: 'bg-[color-mix(in_srgb,var(--primary)_22%,var(--surface))] border border-primary/30 text-(--text-primary)',
    High: 'bg-[color-mix(in_srgb,var(--warning)_30%,var(--surface))] border border-warning/40 text-(--text-primary)',
    Critical: 'bg-[color-mix(in_srgb,var(--danger)_35%,var(--surface))] border border-danger/50 text-(--text-primary)',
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

function initials(name: string) {
    return name
        .split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('');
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
    const [backlogOpen, setBacklogOpen] = useState(true);
    const [techSearch, setTechSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<'All' | 'Available' | 'On Job'>('All');

    const timeline = useMemo(
        () => buildTimeline(items, technicians, now),
        [items, technicians, now],
    );

    const span = timeline.shiftEnd - timeline.shiftStart;
    const hours = Array.from({ length: span + 1 }, (_, i) => timeline.shiftStart + i);

    // Current time indicator position (e.g. 10:30 = 10.5)
    const currentHour = useMemo(() => {
        if (now === 0) return 0;
        const d = new Date(now);
        return d.getHours() + d.getMinutes() / 60;
    }, [now]);

    const showNowLine = currentHour >= timeline.shiftStart && currentHour <= timeline.shiftEnd;
    const nowLineLeft = showNowLine ? ((currentHour - timeline.shiftStart) / span) * 100 : 0;

    const filteredLanes = useMemo(() => {
        return timeline.lanes.filter((lane) => {
            if (statusFilter !== 'All' && lane.technician.status !== statusFilter) {
                return false;
            }
            if (techSearch.trim()) {
                const q = techSearch.toLowerCase();
                return (
                    lane.technician.name.toLowerCase().includes(q) ||
                    lane.technician.role.toLowerCase().includes(q)
                );
            }
            return true;
        });
    }, [timeline.lanes, techSearch, statusFilter]);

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
            <Card className="p-4 shadow-[var(--shadow-md)]">
                <Skeleton className="h-105 w-full rounded-xl" />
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
        const width = Math.min(rawWidth, 100 - left);
        return { left: `${Math.max(0, left)}%`, width: `${Math.max(2, width)}%` };
    };

    return (
        <div className="space-y-4">
            {/* Collapsible Backlog rail */}
            <Card className="p-3 shadow-[var(--shadow-md)]">
                <div className="flex items-center justify-between">
                    <button
                        type="button"
                        onClick={() => setBacklogOpen((v) => !v)}
                        className="flex items-center gap-2 text-sm font-semibold text-(--text-primary) transition-colors hover:text-primary"
                    >
                        <Inbox size={15} className="text-primary" />
                        <span>Unassigned Backlog</span>
                        <Badge variant="neutral">{timeline.backlog.length}</Badge>
                        <ChevronDown
                            size={14}
                            className={cn(
                                'text-(--text-secondary) transition-transform duration-200',
                                backlogOpen && 'rotate-180',
                            )}
                        />
                    </button>
                    <span className="hidden text-xs text-(--text-secondary) sm:inline">
                        Drag a job onto a technician lane to assign
                    </span>
                </div>

                {backlogOpen && (
                    <div className="mt-2.5 border-t border-(--border-subtle) pt-2.5">
                        {timeline.backlog.length === 0 ? (
                            <p className="py-2 text-center text-xs text-(--text-secondary)">
                                Backlog is clear — all active jobs are assigned.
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
                                            'flex shrink-0 cursor-grab items-center gap-2 rounded-lg border px-3 py-1.5 text-xs shadow-xs transition-all active:cursor-grabbing hover:shadow-sm',
                                            priorityFill[order.priority],
                                            slaRing[sla.tier],
                                            draggingId === order.id && 'opacity-40',
                                        )}
                                        title={`${order.customer} · ${order.priority} · SLA ${sla.label}`}
                                    >
                                        <GripVertical size={12} className="opacity-60" />
                                        <OrgAvatar
                                            name={order.customer}
                                            logoUrl={getCustomerLogo(order.customer)}
                                            size={20}
                                            className="rounded-xs shrink-0"
                                        />
                                        <span className="font-semibold">
                                            {order.workOrderNo}
                                        </span>
                                        <span className="opacity-80">
                                            {order.customer}
                                        </span>
                                        <span className="rounded bg-surface/60 px-1.5 py-0.5 text-[10px] font-medium">
                                            {order.estimatedHours ?? 1}h
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </Card>

            {/* Timeline Filter & Search Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-(--border-subtle) bg-surface px-4 py-2.5 shadow-xs">
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <Search
                            size={13}
                            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-(--text-secondary)"
                        />
                        <input
                            type="text"
                            value={techSearch}
                            onChange={(e) => setTechSearch(e.target.value)}
                            placeholder="Filter technicians..."
                            className="w-48 rounded-lg border border-(--border-subtle) bg-(--surface-secondary) py-1.5 pl-8 pr-2.5 text-xs text-(--text-primary) placeholder:text-(--text-secondary) focus:border-primary focus:outline-none"
                        />
                    </div>

                    <div className="flex items-center gap-1 rounded-lg bg-(--surface-secondary) p-0.5 text-xs">
                        {(['All', 'Available', 'On Job'] as const).map((s) => (
                            <button
                                key={s}
                                type="button"
                                onClick={() => setStatusFilter(s)}
                                className={cn(
                                    'rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                                    statusFilter === s
                                        ? 'bg-surface font-semibold text-(--text-primary) shadow-xs'
                                        : 'text-(--text-secondary) hover:text-(--text-primary)',
                                )}
                            >
                                {s}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="flex items-center gap-3 text-xs text-(--text-secondary)">
                    <span className="flex items-center gap-1.5">
                        <Clock size={13} className="text-primary" />
                        <span>Shift: {hourLabel(timeline.shiftStart)} – {hourLabel(timeline.shiftEnd)}</span>
                    </span>
                    <span>Showing {filteredLanes.length} technicians</span>
                </div>
            </div>

            {/* Timeline grid */}
            <Card className="overflow-hidden p-0 shadow-[var(--shadow-md)]">
                {/* Hour ruler */}
                <div className="flex border-b border-(--border-subtle) bg-(--surface-secondary)">
                    <div className="w-56 shrink-0 border-r border-(--border-subtle) px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-(--text-secondary)">
                        Technician & Load
                    </div>
                    <div className="relative flex-1">
                        <div className="flex">
                            {hours.slice(0, -1).map((h) => (
                                <div
                                    key={h}
                                    className="flex-1 border-r border-(--border-subtle) px-1.5 py-2 text-[10px] font-semibold text-(--text-secondary)"
                                >
                                    {hourLabel(h)}
                                </div>
                            ))}
                        </div>

                        {/* Current Time Badge */}
                        {showNowLine && (
                            <div
                                className="absolute top-0 bottom-0 z-20 flex flex-col items-center"
                                style={{ left: `${nowLineLeft}%` }}
                            >
                                <span className="-translate-x-1/2 rounded bg-danger px-1 py-0.2 text-[9px] font-bold text-white shadow-xs">
                                    Now
                                </span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Lanes */}
                <div className="max-h-[calc(100vh-22rem)] min-h-80 overflow-y-auto">
                    {filteredLanes.map((lane) => {
                        const isOver = overTech === lane.technician.name;
                        const statusColor =
                            lane.technician.status === 'Available'
                                ? 'var(--success)'
                                : lane.technician.status === 'On Job'
                                  ? 'var(--warning)'
                                  : 'var(--text-secondary)';

                        return (
                            <div
                                key={lane.technician.id}
                                className="flex border-b border-(--border-subtle) transition-colors last:border-b-0 hover:bg-(--surface-secondary)/30"
                            >
                                {/* Lane label with Technician profile & load bar */}
                                <div className="w-56 shrink-0 border-r border-(--border-subtle) bg-surface/60 px-3.5 py-2.5">
                                    <div className="flex items-center gap-2">
                                        <div className="relative shrink-0">
                                            <UserAvatar
                                                name={lane.technician.name}
                                                src={lane.technician.avatarUrl}
                                                size={28}
                                                className="shrink-0 shadow-2xs"
                                            />
                                            <span
                                                className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full ring-2 ring-surface"
                                                style={{ backgroundColor: statusColor }}
                                            />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="truncate text-xs font-semibold text-(--text-primary)">
                                                {lane.technician.name}
                                            </div>
                                            <div className="truncate text-[10px] text-(--text-secondary)">
                                                {lane.technician.role}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Capacity Progress Meter */}
                                    <div className="mt-2">
                                        <div className="flex items-center justify-between text-[10px] text-(--text-secondary)">
                                            <span>{lane.bookedHours}h / {span}h</span>
                                            {lane.overbooked ? (
                                                <span className="flex items-center gap-0.5 font-bold text-danger">
                                                    <TriangleAlert size={10} /> Over
                                                </span>
                                            ) : (
                                                <span>{lane.technician.status}</span>
                                            )}
                                        </div>
                                        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-(--surface-secondary)">
                                            <div
                                                className={cn(
                                                    'h-full rounded-full transition-all duration-300',
                                                    lane.overbooked ? 'bg-danger' : 'bg-primary',
                                                )}
                                                style={{
                                                    width: `${Math.min(100, (lane.bookedHours / span) * 100)}%`,
                                                }}
                                            />
                                        </div>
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
                                        'relative min-h-14 flex-1 transition-colors',
                                        isOver &&
                                            'bg-[color-mix(in_srgb,var(--primary)_10%,transparent)]',
                                    )}
                                >
                                    {/* Hour gridlines */}
                                    <div className="pointer-events-none absolute inset-0 flex">
                                        {hours.slice(0, -1).map((h) => (
                                            <div
                                                key={h}
                                                className="flex-1 border-r border-(--border-subtle)"
                                            />
                                        ))}
                                    </div>

                                    {/* Current Time Vertical Line */}
                                    {showNowLine && (
                                        <div
                                            className="pointer-events-none absolute top-0 bottom-0 z-10 border-l-2 border-dashed border-danger/70"
                                            style={{ left: `${nowLineLeft}%` }}
                                        />
                                    )}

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
                                                'absolute top-1.5 bottom-1.5 flex cursor-grab items-center justify-between gap-1 overflow-hidden rounded-md px-2 text-[11px] font-medium shadow-xs transition-all hover:shadow-sm active:cursor-grabbing',
                                                priorityFill[seg.order.priority],
                                                slaRing[seg.sla.tier],
                                                seg.overflow &&
                                                    'border-r-2 border-dashed border-danger',
                                                draggingId === seg.order.id &&
                                                    'opacity-40',
                                            )}
                                        >
                                            <div className="flex items-center gap-1 min-w-0 overflow-hidden">
                                                <OrgAvatar
                                                    name={seg.order.customer}
                                                    logoUrl={getCustomerLogo(seg.order.customer)}
                                                    size={16}
                                                    className="rounded-xs shrink-0"
                                                />
                                                <span className="truncate font-semibold">
                                                    {seg.order.workOrderNo}
                                                </span>
                                            </div>
                                            <span className="shrink-0 text-[10px] opacity-75">
                                                {seg.durationH}h
                                            </span>
                                        </div>
                                    ))}

                                    {lane.segments.length === 0 && (
                                        <div className="pointer-events-none flex h-14 items-center px-4 text-xs text-(--text-secondary)">
                                            {isOver ? (
                                                <span className="font-semibold text-primary">
                                                    Drop here to assign to {lane.technician.name}
                                                </span>
                                            ) : (
                                                <span className="opacity-60">No jobs scheduled</span>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}

                    {filteredLanes.length === 0 && (
                        <div className="py-12 text-center text-xs text-(--text-secondary)">
                            No technicians match your search/filter criteria.
                        </div>
                    )}
                </div>
            </Card>
        </div>
    );
}
