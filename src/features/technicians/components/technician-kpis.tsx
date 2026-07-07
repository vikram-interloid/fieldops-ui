'use client';

import { CircleCheck, Star, UserCheck, Users } from 'lucide-react';

import { StatCard } from '@/components/ui/stat-card';
import { FadeItem, Stagger } from '@/components/ui/motion';
import { autoGridStyle } from '@/components/ui/auto-grid';
import { useMounted } from '@/hooks/use-mounted';
import { useTechniciansStore } from '@/store/technicians-store';

export function TechnicianKpis() {
    const mounted = useMounted();
    const items = useTechniciansStore((s) => s.items);

    const available = items.filter((t) => t.status === 'Available').length;
    const onJob = items.filter((t) => t.status === 'On Job').length;
    const avg =
        items.length > 0
            ? (
                  items.reduce((sum, t) => sum + t.rating, 0) / items.length
              ).toFixed(1)
            : '0.0';

    const v = (value: string) => (mounted ? value : '—');

    const kpis = [
        { title: 'Total Technicians', value: v(String(items.length)), icon: Users },
        { title: 'Available Now', value: v(String(available)), icon: UserCheck },
        { title: 'On Job', value: v(String(onJob)), icon: CircleCheck },
        { title: 'Avg Rating', value: v(avg), icon: Star },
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
