'use client';

import { MapPin, Navigation } from 'lucide-react';

import { Card } from '@/components/ui/card';
import type { WorkOrder } from '@/features/work-orders/data/work-orders';
import { statusVariant } from '@/features/work-orders/lib/badges';

const statusColor: Record<string, string> = {
    Open: 'var(--primary)',
    'In Progress': 'var(--warning)',
    Overdue: 'var(--danger)',
    Completed: 'var(--success)',
};

/** Deterministic 0–100 position from the work order id (percentage layout). */
function positionFor(id: string): { x: number; y: number } {
    let hash = 0;
    for (let i = 0; i < id.length; i++) {
        hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
    }
    const x = 12 + (hash % 76);
    const y = 14 + ((hash >> 8) % 70);
    return { x, y };
}

export function JobsMap({ jobs }: { jobs: WorkOrder[] }) {
    return (
        <Card className="flex h-full flex-col p-0">
            <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    Job Locations
                </h3>
                <span className="text-xs text-[var(--text-secondary)]">
                    {jobs.length} on map
                </span>
            </div>

            <div
                className="relative min-h-[420px] flex-1 overflow-hidden rounded-b-[var(--radius-lg)]"
                style={{
                    backgroundColor: 'var(--background)',
                    backgroundImage:
                        'linear-gradient(color-mix(in srgb, var(--text-secondary) 12%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in srgb, var(--text-secondary) 12%, transparent) 1px, transparent 1px)',
                    backgroundSize: '40px 40px',
                }}
            >
                {/* faux routes / depot */}
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                    <div className="flex flex-col items-center">
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--primary)] text-white shadow-lg ring-4 ring-[color-mix(in_srgb,var(--primary)_25%,transparent)]">
                            <Navigation size={16} />
                        </span>
                        <span className="mt-1 rounded-md bg-[var(--surface)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-secondary)] shadow">
                            You
                        </span>
                    </div>
                </div>

                {jobs.map((job) => {
                    const { x, y } = positionFor(job.id);
                    const color = statusColor[job.status] ?? 'var(--primary)';
                    return (
                        <div
                            key={job.id}
                            className="group absolute -translate-x-1/2 -translate-y-full"
                            style={{ left: `${x}%`, top: `${y}%` }}
                            title={`${job.id} — ${job.customer} (${job.status})`}
                        >
                            <MapPin
                                size={28}
                                strokeWidth={2.5}
                                style={{ color }}
                                className="drop-shadow transition-transform group-hover:scale-125"
                                fill="var(--surface)"
                            />
                            <div className="pointer-events-none absolute bottom-full left-1/2 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-[var(--surface)] px-2 py-1 text-[11px] font-medium text-[var(--text-primary)] shadow-lg ring-1 ring-[var(--border)] group-hover:block">
                                {job.id} · {job.customer}
                            </div>
                        </div>
                    );
                })}

                {/* legend */}
                <div className="absolute bottom-3 left-3 flex flex-wrap gap-3 rounded-lg bg-[color-mix(in_srgb,var(--surface)_85%,transparent)] px-3 py-2 text-[11px] backdrop-blur">
                    {(Object.keys(statusColor) as (keyof typeof statusVariant)[]).map(
                        (status) => (
                            <span
                                key={status}
                                className="flex items-center gap-1.5 text-[var(--text-secondary)]"
                            >
                                <span
                                    className="h-2 w-2 rounded-full"
                                    style={{ backgroundColor: statusColor[status] }}
                                />
                                {status}
                            </span>
                        ),
                    )}
                </div>
            </div>
        </Card>
    );
}
