import type { Technician } from '@/features/technicians/data/technicians';
import type {
    WorkOrder,
    WorkOrderPriority,
} from '@/features/work-orders/data/work-orders';

import {
    SHIFT_END_HOUR,
    SHIFT_START_HOUR,
    type TechnicianLoad,
    technicianLoad,
} from './capacity';
import { isUnassigned } from './engine';
import { type SlaRisk, slaRisk } from './sla';

const PRIORITY_RANK: Record<WorkOrderPriority, number> = {
    Critical: 0,
    High: 1,
    Medium: 2,
    Low: 3,
};

/** A single job block laid out on a technician's lane for the day. */
export type TimelineSegment = {
    order: WorkOrder;
    sla: SlaRisk;
    /** Absolute clock hours within the day (e.g. 8.5 = 08:30). */
    startHour: number;
    endHour: number;
    durationH: number;
    /** True when the block runs past the shift end (over-scheduled). */
    overflow: boolean;
};

export type TimelineLane = {
    technician: Technician;
    load: TechnicianLoad;
    segments: TimelineSegment[];
    /** Total scheduled hours in the lane. */
    bookedHours: number;
    /** True when booked hours exceed the shift length. */
    overbooked: boolean;
};

export type Timeline = {
    lanes: TimelineLane[];
    shiftStart: number;
    shiftEnd: number;
    /** Unassigned backlog to drag onto a lane. */
    backlog: { order: WorkOrder; sla: SlaRisk }[];
};

function jobDuration(order: WorkOrder): number {
    return Math.max(0.5, order.estimatedHours ?? 1);
}

/**
 * Build a day timeline: one lane per technician with their assigned jobs laid
 * out sequentially across the shift, plus the unassigned backlog. Since precise
 * scheduled times are sparse, jobs are packed in SLA-then-priority order from
 * the shift start — a deterministic, conflict-free layout that still surfaces
 * over-capacity lanes. Pure: pass `now` for the reference clock.
 */
export function buildTimeline(
    orders: WorkOrder[],
    technicians: Technician[],
    now: number,
): Timeline {
    const shiftLength = SHIFT_END_HOUR - SHIFT_START_HOUR;

    const lanes: TimelineLane[] = technicians.map((technician) => {
        const jobs = orders
            .filter(
                (o) =>
                    o.status !== 'Completed' &&
                    !isUnassigned(o) &&
                    o.technician.trim().toLowerCase() ===
                        technician.name.trim().toLowerCase(),
            )
            .map((order) => ({ order, sla: slaRisk(order, now) }))
            .sort((a, b) => {
                if (a.sla.rank !== b.sla.rank) return a.sla.rank - b.sla.rank;
                return (
                    PRIORITY_RANK[a.order.priority] -
                    PRIORITY_RANK[b.order.priority]
                );
            });

        let cursor = SHIFT_START_HOUR;
        const segments: TimelineSegment[] = jobs.map(({ order, sla }) => {
            const durationH = jobDuration(order);
            const startHour = cursor;
            const endHour = startHour + durationH;
            cursor = endHour;
            return {
                order,
                sla,
                startHour,
                endHour,
                durationH,
                overflow: endHour > SHIFT_END_HOUR,
            };
        });

        const bookedHours = segments.reduce((sum, s) => sum + s.durationH, 0);

        return {
            technician,
            load: technicianLoad(technician),
            segments,
            bookedHours,
            overbooked: bookedHours > shiftLength,
        };
    });

    const backlog = orders
        .filter((o) => o.status !== 'Completed' && isUnassigned(o))
        .map((order) => ({ order, sla: slaRisk(order, now) }))
        .sort((a, b) => a.sla.rank - b.sla.rank);

    return {
        lanes,
        shiftStart: SHIFT_START_HOUR,
        shiftEnd: SHIFT_END_HOUR,
        backlog,
    };
}
