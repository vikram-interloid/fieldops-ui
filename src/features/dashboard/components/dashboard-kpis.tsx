'use client';

import {
    CalendarCheck,
    CircleAlert,
    ClipboardList,
    Clock3,
    ShieldCheck,
    Target,
    Timer,
    Users,
} from 'lucide-react';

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
    const active = filtered.filter((o) => o.status !== 'Completed');
    const open = active.filter(
        (o) => o.status === 'Open' || o.status === 'In Progress',
    ).length;
    const overdue = filtered.filter((o) => o.status === 'Overdue').length;
    const completed = filtered.filter((o) => o.status === 'Completed').length;
    const decided = completed + overdue;
    const compliance = decided ? Math.round((completed / decided) * 100) : 0;
    const completionRate = filtered.length
        ? Math.round((completed / filtered.length) * 100)
        : 0;
    const criticalBacklog = active.filter(
        (o) => o.priority === 'Critical',
    ).length;
    const scheduledActive = active.filter((o) => o.scheduledDate).length;
    const scheduleCoverage = active.length
        ? Math.round((scheduledActive / active.length) * 100)
        : 0;
    const estimatedFieldHours = active.reduce(
        (total, order) => total + (order.estimatedHours ?? 0),
        0,
    );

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
        {
            title: 'Completion Rate',
            value: mounted ? String(completionRate) + '%' : '—',
            icon: Target,
        },
        {
            title: 'Critical Backlog',
            value: mounted ? String(criticalBacklog) : '—',
            icon: CircleAlert,
        },
        {
            title: 'Schedule Coverage',
            value: mounted ? String(scheduleCoverage) + '%' : '—',
            icon: CalendarCheck,
        },
        {
            title: 'Est. Field Hours',
            value: mounted ? String(estimatedFieldHours) : '—',
            icon: Clock3,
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
