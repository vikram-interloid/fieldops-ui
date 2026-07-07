'use client';

import { ClipboardList, ShieldCheck, Timer, Users } from 'lucide-react';

import { StatCard } from '@/components/ui/stat-card';
import { FadeItem, Stagger } from '@/components/ui/motion';
import { autoGridStyle } from '@/components/ui/auto-grid';
import { useMounted } from '@/hooks/use-mounted';
import { useTechniciansStore } from '@/store/technicians-store';
import { useWorkOrdersStore } from '@/store/work-orders-store';

import type { DashboardFilters } from './dashboard-filters';
import { matchesFilters } from './dashboard-filters';

export function DashboardKpis({ filters }: { filters: DashboardFilters }) {
    const mounted = useMounted();
    const orders = useWorkOrdersStore((s) => s.items);
    const technicians = useTechniciansStore((s) => s.items);

    const filtered = orders.filter((o) => matchesFilters(o, filters));
    const open = filtered.filter(
        (o) => o.status === 'Open' || o.status === 'In Progress',
    ).length;
    const overdue = filtered.filter((o) => o.status === 'Overdue').length;
    const completed = filtered.filter((o) => o.status === 'Completed').length;
    const decided = completed + overdue;
    const compliance = decided ? Math.round((completed / decided) * 100) : 0;

    const kpis = [
        {
            title: 'Open Work Orders',
            value: mounted ? String(open) : '—',
            icon: ClipboardList,
        },
        {
            title: 'Overdue Jobs',
            value: mounted ? String(overdue) : '—',
            icon: Timer,
        },
        {
            title: 'Technicians',
            value: mounted ? String(technicians.length) : '—',
            icon: Users,
        },
        {
            title: 'SLA Compliance',
            value: mounted ? `${compliance}%` : '—',
            icon: ShieldCheck,
        },
    ];

    return (
        <Stagger style={autoGridStyle(230)}>
            {kpis.map((kpi) => (
                <FadeItem key={kpi.title}>
                    <StatCard {...kpi} />
                </FadeItem>
            ))}
        </Stagger>
    );
}
