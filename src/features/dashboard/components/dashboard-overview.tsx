import { autoGridStyle } from '@/components/ui/auto-grid';

import type { DashboardFilters } from './dashboard-filters';
import { RecentWorkOrders } from './recent-work-orders';
import { SlaPerformanceChart } from './sla-performance-chart';
import { WorkOrderStatusChart } from './work-order-status-chart';

export function DashboardOverview({ filters }: { filters: DashboardFilters }) {
    return (
        <div style={autoGridStyle(380)}>
            <SlaPerformanceChart />
            <WorkOrderStatusChart filters={filters} />
            <RecentWorkOrders filters={filters} />
        </div>
    );
}
