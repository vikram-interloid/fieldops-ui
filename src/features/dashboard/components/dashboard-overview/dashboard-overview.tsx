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
    const hydrated = useWorkOrdersStore((state) => state.hydrated);
    const loading = !hydrated;

    // Apply active filters to all widgets
    const filtered = useMemo(
        () => workOrders.filter((o) => matchesFilters(o, filters)),
        [workOrders, filters],
    );

    const metrics = useMemo(() => getWorkOrderMetrics(filtered), [filtered]);

    return (
        <>
            <div data-widget="Key Metrics">
                <DashboardKpis filters={filters} />
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
                <div className="min-w-0" data-widget="Recent Work Orders">
                    <RecentWorkOrdersWidget
                        filters={filters}
                        loading={loading}
                    />
                </div>
                <div className="min-w-0" data-widget="Needs Attention">
                    <NeedsAttentionWidget
                        overdue={metrics.overdue}
                        critical={metrics.critical}
                        unaccepted={metrics.unaccepted}
                        dueToday={metrics.scheduledToday}
                        loading={loading}
                    />
                </div>
                <div className="min-w-0" data-widget="Work Order Status">
                    <WorkOrderStatusWidget metrics={metrics} loading={loading} />
                </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
                <div className="lg:col-span-2" data-widget="SLA Performance">
                    <SlaPerformanceWidget />
                </div>

                <div className="min-w-0" data-widget="Priority Breakdown">
                    <PriorityBreakdownWidget
                        metrics={metrics}
                        loading={loading}
                    />
                </div>
            </div>
        </>
    );
}
