'use client';

import { DashboardSection } from '../../../../../components/ui/panel/dashboard-section';
import { WorkOrderStatusChart } from './work-order-status-chart';

import type { WorkOrderMetrics } from '@/features/dashboard/analytics';
import { WorkOrderStatusChartData } from './work-order-status.types';

type Props = Readonly<{
    metrics: WorkOrderMetrics;
}>;

export function WorkOrderStatusWidget({
    metrics,
}: Props) {
    const data: WorkOrderStatusChartData[] = [
        {
            name: 'Open',
            value: metrics.open,
        },
        {
            name: 'In Progress',
            value: metrics.inProgress,
        },
        {
            name: 'Overdue',
            value: metrics.overdue,
        },
        {
            name: 'Completed',
            value: metrics.completed,
        },
    ];

    return (
        <DashboardSection
            title="Work Order Status"
            subtitle="Current work order distribution"
        >
            <WorkOrderStatusChart data={data} />
        </DashboardSection>
    );
}
