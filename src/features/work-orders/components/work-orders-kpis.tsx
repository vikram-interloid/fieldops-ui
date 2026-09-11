'use client';

import { AlertTriangle, ClipboardList, Clock, Loader } from 'lucide-react';

import { StatCard } from '@/components/ui/stat-card';
import { FadeItem, Stagger } from '@/components/ui/motion';
import { autoGridStyle } from '@/components/ui/auto-grid';
import { useMounted } from '@/hooks/use-mounted';
import { useWorkOrdersStore } from '@/store/work-orders-store';

export function WorkOrdersKpis() {
    const mounted = useMounted();
    const items = useWorkOrdersStore((s) => s.items);

    const count = (status: string) =>
        mounted ? String(items.filter((wo) => wo.status === status).length) : '—';

    const kpis = [
        { title: 'Total Work Orders', value: mounted ? String(items.length) : '—', icon: ClipboardList, tone: 'primary' as const },
        { title: 'Open', value: count('Open'), icon: Clock, tone: 'info' as const },
        { title: 'In Progress', value: count('In Progress'), icon: Loader, tone: 'warning' as const },
        { title: 'Overdue', value: count('Overdue'), icon: AlertTriangle, tone: 'danger' as const },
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
