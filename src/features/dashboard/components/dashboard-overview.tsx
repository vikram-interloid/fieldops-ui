import { RecentWorkOrders } from './recent-work-orders';
import { SlaPerformanceChart } from './sla-performance-chart';
import { WorkOrderStatusChart } from './work-order-status-chart';

export function DashboardOverview() {
  return (
    <div
      className="
        grid
        gap-6
        grid-cols-1
        xl:grid-cols-2
        2xl:grid-cols-3
      "
    >
      <SlaPerformanceChart />

      <WorkOrderStatusChart />

      <RecentWorkOrders />
    </div>
  );
}
