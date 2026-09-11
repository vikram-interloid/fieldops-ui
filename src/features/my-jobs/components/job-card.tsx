'use client';

import { Calendar, CheckCircle2, Clock, MapPin, PlayCircle } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useWorkOrdersStore } from '@/store/work-orders-store';

import type { WorkOrder } from '@/features/work-orders/data/work-orders';
import {
    priorityVariant,
    statusVariant,
} from '@/features/work-orders/lib/badges';

export function JobCard({ job }: { job: WorkOrder }) {
    const accept = useWorkOrdersStore((s) => s.accept);
    const setStatus = useWorkOrdersStore((s) => s.setStatus);

    const isCompleted = job.status === 'Completed';
    const pendingAcceptance = !job.accepted && !isCompleted;
    const accepted = job.accepted && job.status !== 'In Progress' && !isCompleted;
    const inProgress = job.status === 'In Progress';

    return (
        <Card hover className="p-5">
            <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="font-semibold text-[var(--text-primary)]">
                                {job.id}
                            </span>
                            <Badge variant={priorityVariant[job.priority]}>
                                {job.priority}
                            </Badge>
                        </div>
                        <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
                            {job.customer}
                            {job.serviceType ? ` · ${job.serviceType}` : ''}
                        </p>
                    </div>
                    <Badge variant={statusVariant[job.status]}>{job.status}</Badge>
                </div>

                {job.description && (
                    <p className="line-clamp-2 text-sm text-[var(--text-secondary)]">
                        {job.description}
                    </p>
                )}

                <div className="grid grid-cols-1 gap-2 text-sm text-[var(--text-secondary)] sm:grid-cols-2">
                    {job.location && (
                        <span className="flex items-center gap-1.5">
                            <MapPin size={14} className="text-[var(--primary)]" />
                            {job.location}
                        </span>
                    )}
                    <span className="flex items-center gap-1.5">
                        <Calendar size={14} className="text-[var(--primary)]" />
                        Due {job.due}
                    </span>
                    {job.estimatedHours != null && (
                        <span className="flex items-center gap-1.5">
                            <Clock size={14} className="text-[var(--primary)]" />
                            ~{job.estimatedHours}h estimated
                        </span>
                    )}
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                    {pendingAcceptance && (
                        <>
                            <Button size="sm" onClick={() => accept(job.id)}>
                                <CheckCircle2 size={15} />
                                Accept Job
                            </Button>
                            <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setStatus(job.id, 'Open')}
                            >
                                Decline
                            </Button>
                        </>
                    )}

                    {accepted && (
                        <Button
                            size="sm"
                            onClick={() => setStatus(job.id, 'In Progress')}
                        >
                            <PlayCircle size={15} />
                            Start Job
                        </Button>
                    )}

                    {inProgress && (
                        <Button
                            size="sm"
                            onClick={() => setStatus(job.id, 'Completed')}
                            leftIcon={<CheckCircle2 size={15} />}
                        >
                            Complete Job
                        </Button>
                    )}

                    {isCompleted && (
                        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--success)]">
                            <CheckCircle2 size={15} />
                            Completed
                        </span>
                    )}
                </div>
            </div>
        </Card>
    );
}
