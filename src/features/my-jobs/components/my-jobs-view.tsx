'use client';

import { useMemo, useState } from 'react';
import { CheckCircle2, Clock, Inbox, Loader } from 'lucide-react';

import { autoGridStyle } from '@/components/ui/auto-grid';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { StatCard } from '@/components/ui/stat-card';
import { FadeItem, Stagger } from '@/components/ui/motion';
import { useMounted } from '@/hooks/use-mounted';
import { useAuthStore } from '@/store/auth-store';
import { useWorkOrdersStore } from '@/store/work-orders-store';

import type { WorkOrder } from '@/features/work-orders/data/work-orders';

import { JobCard } from './job-card';
import { JobsMap } from './jobs-map';

const TABS = ['All', 'Pending', 'In Progress', 'Completed'] as const;
type Tab = (typeof TABS)[number];

function matchesTab(job: WorkOrder, tab: Tab): boolean {
    if (tab === 'All') return true;
    if (tab === 'In Progress') return job.status === 'In Progress';
    if (tab === 'Completed') return job.status === 'Completed';
    // Pending = assigned but not yet completed / in progress
    return job.status !== 'Completed' && job.status !== 'In Progress';
}

export function MyJobsView() {
    const mounted = useMounted();
    const items = useWorkOrdersStore((s) => s.items);
    const user = useAuthStore((s) => s.user);
    const [tab, setTab] = useState<Tab>('All');

    // Only jobs assigned to the signed-in technician. No fallback identity —
    // an unlinked account sees an empty state, never someone else's jobs.
    const technicianName = user?.technicianName;

    const myJobs = useMemo(
        () =>
            technicianName
                ? items.filter((wo) => wo.technician === technicianName)
                : [],
        [items, technicianName],
    );

    const visible = useMemo(
        () => myJobs.filter((job) => matchesTab(job, tab)),
        [myJobs, tab],
    );

    const stats = [
        { title: 'Assigned', value: String(myJobs.length), icon: Inbox },
        {
            title: 'Pending',
            value: String(myJobs.filter((j) => matchesTab(j, 'Pending')).length),
            icon: Clock,
        },
        {
            title: 'In Progress',
            value: String(myJobs.filter((j) => j.status === 'In Progress').length),
            icon: Loader,
        },
        {
            title: 'Completed',
            value: String(myJobs.filter((j) => j.status === 'Completed').length),
            icon: CheckCircle2,
        },
    ];

    if (!mounted) {
        return (
            <div className="space-y-6">
                <div style={autoGridStyle(230)}>
                    {Array.from({ length: 4 }).map((_, i) => (
                        <Card key={i}>
                            <Skeleton className="h-16 w-full" />
                        </Card>
                    ))}
                </div>
                <Skeleton className="h-[420px] w-full" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <Stagger style={autoGridStyle(230)}>
                {stats.map((s) => (
                    <FadeItem key={s.title}>
                        <StatCard {...s} />
                    </FadeItem>
                ))}
            </Stagger>

            <div className="flex flex-wrap items-center gap-2">
                {TABS.map((t) => {
                    const active = tab === t;
                    const count = myJobs.filter((j) => matchesTab(j, t)).length;
                    return (
                        <button
                            key={t}
                            onClick={() => setTab(t)}
                            className={
                                active
                                    ? 'rounded-lg bg-[var(--primary)] px-3 py-1.5 text-xs font-medium text-white shadow-sm'
                                    : 'rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] hover:border-[var(--primary)]'
                            }
                        >
                            {t} ({count})
                        </button>
                    );
                })}
            </div>

            <div
                className="grid gap-6"
                style={{ gridTemplateColumns: 'minmax(0, 1fr)' }}
            >
                <div className="grid gap-6 xl:grid-cols-2">
                    <div className="space-y-4">
                        {visible.length === 0 ? (
                            <Card>
                                <p className="py-10 text-center text-sm text-[var(--text-secondary)]">
                                    No jobs in this view.
                                </p>
                            </Card>
                        ) : (
                            visible.map((job) => (
                                <JobCard key={job.id} job={job} />
                            ))
                        )}
                    </div>

                    <div className="xl:sticky xl:top-6 xl:self-start">
                        <JobsMap jobs={myJobs} />
                    </div>
                </div>
            </div>
        </div>
    );
}
