'use client';

import { DashboardSection } from '../../../../../components/ui/panel/dashboard-section';
import { PriorityBreakdownChart } from './priority-breakdown-chart';
import { WorkOrderMetrics } from '@/features/dashboard/analytics';
import { PriorityChartData } from './priority-breakdown-types';

type Props = Readonly<{
    metrics: WorkOrderMetrics;
}>;

export function PriorityBreakdownWidget({
    metrics,
}: Props) {
    const data: PriorityChartData[] = [
        { name: 'Low', value: metrics.low },
        { name: 'Medium', value: metrics.medium },
        { name: 'High', value: metrics.high },
        { name: 'Critical', value: metrics.critical },
    ];
    return (
        <DashboardSection
            title="Priority Breakdown"
            subtitle="Distribution of work orders by priority"
        >
            <PriorityBreakdownChart
                data={data}
            />
        </DashboardSection>
    );
}
