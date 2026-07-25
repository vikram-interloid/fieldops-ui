'use client';

import { useEffect } from 'react';

import { DashboardSection } from '@/components/ui/panel/dashboard-section';
import { useSlaStore } from '@/store/sla-store';
import { SlaPerformanceChart } from './sla-performance-chart';
import { SlaPerformanceData } from './sla-performance.types';

export function SlaPerformanceWidget() {
    const summary = useSlaStore(s => s.summary);
    const fetchSummary = useSlaStore(s => s.fetchSummary);

    useEffect(() => {
        void fetchSummary();
    }, [fetchSummary]);

    if (!summary) {
        return null;
    }

    const data: SlaPerformanceData = {
        percentage: summary.compliance,
        target: 90,
        segments: [
            {
                key: 'met',
                label: 'Met',
                value: summary.counts.met,
            },
            {
                key: 'onTrack',
                label: 'On Track',
                value: summary.counts.onTrack,
            },
            {
                key: 'atRisk',
                label: 'At Risk',
                value: summary.counts.atRisk,
            },
            {
                key: 'breached',
                label: 'Breached',
                value: summary.counts.breached,
            },
            {
                key: 'paused',
                label: 'Paused',
                value: summary.counts.paused,
            },
        ],
    };

    return (
        <DashboardSection
            title="SLA Performance"
            subtitle="Current SLA compliance"
        >
            <SlaPerformanceChart
                data={data}
            />
        </DashboardSection>
    );
}
