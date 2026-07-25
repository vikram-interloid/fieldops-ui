'use client';

import { DollarSign, Smile, ShieldCheck, Timer } from 'lucide-react';

import { StatCard } from '@/components/ui/stat-card';
import { FadeItem, Stagger } from '@/components/ui/motion';
import { autoGridStyle } from '@/components/ui/auto-grid';

const kpis = [
    { title: 'Revenue (MTD)', value: '$482K', change: '+9.4%', icon: DollarSign },
    { title: 'Avg Resolution', value: '3.2h', change: '-0.4h', icon: Timer },
    { title: 'SLA Compliance', value: '94.2%', change: '+1.1%', icon: ShieldCheck },
    { title: 'CSAT Score', value: '4.6/5', change: '', icon: Smile },
];

export function AnalyticsKpis() {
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
