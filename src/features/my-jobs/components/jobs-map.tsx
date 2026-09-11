'use client';

import { Card } from '@/components/ui/card';
import type { WorkOrder } from '@/features/work-orders/data/work-orders';
import { WorkOrdersMap } from '@/features/work-orders/components/work-orders-map';
import { mappableWorkOrders } from '@/features/work-orders/lib/work-order-location';

/**
 * Real Google map of the jobs' service sites.
 *
 * This replaced a placeholder that positioned pins by hashing the work-order id
 * into an x/y percentage — the pins looked plausible but meant nothing.
 */
const STATUS_LEGEND: { label: string; color: string }[] = [
    { label: 'Open', color: '#0f766e' },
    { label: 'Scheduled', color: '#0369a1' },
    { label: 'In Progress', color: '#b45309' },
    { label: 'Overdue', color: '#b91c1c' },
    { label: 'Completed', color: '#15803d' },
];

export function JobsMap({ jobs }: { jobs: WorkOrder[] }) {
    const plotted = mappableWorkOrders(jobs).length;

    return (
        <Card className="flex h-full flex-col p-0">
            <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    Job Locations
                </h3>
                <span className="text-xs text-[var(--text-secondary)]">
                    {plotted} on map
                </span>
            </div>

            <div className="flex min-h-0 flex-1 flex-col gap-3 p-4">
                <WorkOrdersMap workOrders={jobs} className="min-h-[420px] flex-1" />

                <div className="flex flex-wrap gap-3 text-[11px]">
                    {STATUS_LEGEND.map((entry) => (
                        <span
                            key={entry.label}
                            className="flex items-center gap-1.5 text-[var(--text-secondary)]"
                        >
                            <span
                                className="h-2 w-2 rounded-full"
                                style={{ backgroundColor: entry.color }}
                            />
                            {entry.label}
                        </span>
                    ))}
                </div>
            </div>
        </Card>
    );
}
