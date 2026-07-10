import type { DashboardFilters } from './dashboard-filters';
import { PriorityBreakdownChart } from './priority-breakdown-chart';
import { RecentWorkOrders } from './recent-work-orders';
import { SlaPerformanceChart } from './sla-performance-chart';
import { WorkOrderStatusChart } from './work-order-status-chart';

/**
 * Two balanced rows on wide screens (they stack on small ones):
 *  - Row 1: SLA performance (wide) + work-order status donut
 *  - Row 2: priority mix + recent work orders
 * This fills the vertical space instead of leaving one short row of cards.
 */
export function DashboardOverview({ filters }: { filters: DashboardFilters }) {
    return (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <div className="lg:col-span-2">
                <SlaPerformanceChart />
            </div>
            <div className="lg:col-span-1">
                <WorkOrderStatusChart filters={filters} />
            </div>

            <div className="lg:col-span-1">
                <PriorityBreakdownChart filters={filters} />
            </div>
            <div className="lg:col-span-2">
                <RecentWorkOrders filters={filters} />
            </div>
        </div>
    );
}
