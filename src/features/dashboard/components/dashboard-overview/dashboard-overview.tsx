import { useMemo } from 'react';

import { DashboardFilters, matchesFilters } from '../dashboard-filters';
import { DashboardKpis } from '../dashboard-kpis';

import { RecentWorkOrdersWidget } from '../widgets/recent-work-orders';
import { WorkOrderStatusWidget } from '../widgets/work-order-status';
import { NeedsAttentionWidget } from '../widgets/needs-attention-widget';
import { SlaPerformanceWidget } from '../widgets/sla-performance';

import { useWorkOrdersStore } from '@/store/work-orders-store';
import { getWorkOrderMetrics, WorkOrderMetrics } from '../../analytics';
import { PriorityBreakdownWidget } from '../widgets/priority-breakdown';

type DashboardOverviewProps = Readonly<{
    filters: DashboardFilters;
    metrics: WorkOrderMetrics;
}>;

export function DashboardOverview({
    filters,
}: DashboardOverviewProps) {
    const workOrders = useWorkOrdersStore((state) => state.items);

    // Apply active filters to all widgets
    const filtered = useMemo(
        () => workOrders.filter((o) => matchesFilters(o, filters)),
        [workOrders, filters],
    );

    const metrics = useMemo(() => getWorkOrderMetrics(filtered), [filtered]);

    return (
        <>
            <DashboardKpis filters={filters} />

            <div className="grid gap-4 lg:grid-cols-3">
                <RecentWorkOrdersWidget
                    filters={filters}
                />
                <NeedsAttentionWidget
                    overdue={metrics.overdue}
                    critical={metrics.critical}
                    unaccepted={metrics.unaccepted}
                    dueToday={metrics.scheduledToday}
                />
                <WorkOrderStatusWidget metrics={metrics} />
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
                <div className="lg:col-span-2">
                    <SlaPerformanceWidget />
                </div>

                <PriorityBreakdownWidget
                    metrics={metrics}
                />
            </div>
        </>
    );
}
