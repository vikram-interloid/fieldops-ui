'use client';

import {
    ClipboardList,
    Timer,
    Users,
    CheckCircle2,
} from 'lucide-react';

import { FadeItem } from '@/components/ui/motion';
import { useWorkOrdersStore } from '@/store/work-orders-store';

import { DashboardKpiCard } from '../../../components/ui/metric-card/dashboard-kpi-card';
import { DashboardKpiGrid } from './dashboard-kpi-grid/dashboard-kpi-grid';
import { KpiGridSkeleton } from './widget-skeletons';
import { getWorkOrderMetrics } from '../analytics';
import type { DashboardFilters } from './dashboard-filters';
import { matchesFilters } from './dashboard-filters';

type Props = Readonly<{
    filters?: DashboardFilters;
}>;

export function DashboardKpis({ filters }: Props) {
    const workOrders = useWorkOrdersStore((state) => state.items);
    const hydrated = useWorkOrdersStore((state) => state.hydrated);

    const filtered = filters
        ? workOrders.filter((o) => matchesFilters(o, filters))
        : workOrders;

    const metrics = getWorkOrderMetrics(filtered);
    const allMetrics = getWorkOrderMetrics(workOrders);

    // Compute technician count from filtered set
    const technicianCount = new Set(filtered.map((o) => o.technician).filter(Boolean)).size;
    const allTechnicianCount = new Set(workOrders.map((o) => o.technician).filter(Boolean)).size;

    // Completion rate
    const completionRate = metrics.total > 0 ? Math.round((metrics.completed / metrics.total) * 100) : 0;
    const allCompletionRate = allMetrics.total > 0 ? Math.round((allMetrics.completed / allMetrics.total) * 100) : 0;

    const kpis = [
        {
            title: 'Total Work Orders',
            value: metrics.total,
            icon: ClipboardList,
            variant: 'default' as const,
            subtitle: `${metrics.active} active`,
            trend: filters ? `${metrics.total} / ${allMetrics.total} total` : undefined,
        },
        {
            title: 'Overdue Jobs',
            value: metrics.overdue,
            icon: Timer,
            variant: metrics.overdue > 0 ? ('danger' as const) : ('success' as const),
            subtitle: 'Require action',
            trend: metrics.overdue > 0 ? `${metrics.overdue} overdue` : 'All on track',
            trendDirection: metrics.overdue > 0 ? ('down' as const) : ('up' as const),
        },
        {
            title: 'Active Technicians',
            value: technicianCount,
            icon: Users,
            variant: 'default' as const,
            subtitle: `of ${allTechnicianCount} total`,
        },
        {
            title: 'Completion Rate',
            value: `${completionRate}%`,
            icon: CheckCircle2,
            variant: completionRate >= 80 ? ('success' as const) : completionRate >= 60 ? ('warning' as const) : ('danger' as const),
            subtitle: `${metrics.completed} completed`,
            trend: allCompletionRate !== completionRate ? `All: ${allCompletionRate}%` : undefined,
        },
    ];

    if (!hydrated) {
        return <KpiGridSkeleton cards={kpis.length} />;
    }

    return (
        <DashboardKpiGrid>
            {kpis.map((kpi) => (
                <FadeItem key={kpi.title}>
                    <DashboardKpiCard {...kpi} />
                </FadeItem>
            ))}
        </DashboardKpiGrid>
    );
}
