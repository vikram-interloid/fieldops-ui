'use client';

import {
    ClipboardList,
    Timer,
    Users,
} from 'lucide-react';

import { FadeItem } from '@/components/ui/motion';
import { useWorkOrdersStore } from '@/store/work-orders-store';

import { DashboardKpiCard } from '../../../components/ui/metric-card/dashboard-kpi-card';
import { DashboardKpiGrid } from './dashboard-kpi-grid/dashboard-kpi-grid';
import { getWorkOrderMetrics } from '../analytics';

export function DashboardKpis() {

    const workOrders = useWorkOrdersStore((state) => state.items);
    const metrics = getWorkOrderMetrics(workOrders);
    const kpis = [
        {
            title: 'Open Work Orders',
            value: metrics.open,
            icon: ClipboardList,
        },
        {
            title: 'Overdue Jobs',
            value: metrics.overdue,
            icon: Timer,
        },
        {
            title: 'Technicians',
            value: metrics.overdue,
            icon: Users,
        },
        {
            title: 'Technicians',
            value: metrics.overdue,
            icon: Users,
        },
        {
            title: 'Technicians',
            value: metrics.overdue,
            icon: Users,
        },
        {
            title: 'Technicians',
            value: metrics.overdue,
            icon: Users,
        },
        {
            title: 'Technicians',
            value: metrics.overdue,
            icon: Users,
        },
    ];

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
