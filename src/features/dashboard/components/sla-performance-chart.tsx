'use client';

import { useEffect } from 'react';

import { Card } from '@/components/ui/card';
import { useSlaStore } from '@/store/sla-store';

const SEGMENTS: {
    key: 'met' | 'onTrack' | 'atRisk' | 'breached' | 'paused';
    label: string;
    color: string;
}[] = [
    { key: 'met', label: 'Met', color: 'var(--success, #16a34a)' },
    { key: 'onTrack', label: 'On track', color: '#009797' },
    { key: 'atRisk', label: 'At risk', color: 'var(--warning, #d97706)' },
    { key: 'breached', label: 'Breached', color: 'var(--danger)' },
    { key: 'paused', label: 'Paused', color: 'var(--text-secondary)' },
];

export function SlaPerformanceChart() {
    const summary = useSlaStore((s) => s.summary);
    const fetchSummary = useSlaStore((s) => s.fetchSummary);

    useEffect(() => {
        void fetchSummary();
    }, [fetchSummary]);

    const counts = summary?.counts;
    const total = counts
        ? counts.met +
          counts.onTrack +
          counts.atRisk +
          counts.breached +
          counts.paused
        : 0;

    return (
        <Card hover className="h-full">
            <div className="space-y-6">
                <div className="flex items-baseline justify-between">
                    <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                        SLA Performance
                    </h3>
                    <span className="text-sm text-[var(--text-secondary)]">
                        Resolution compliance
                    </span>
                </div>

                <div className="flex items-end gap-3">
                    <span className="text-5xl font-bold text-[var(--text-primary)]">
                        {summary ? `${summary.compliance}%` : '—'}
                    </span>
                    <span className="pb-2 text-sm text-[var(--text-secondary)]">
                        of decided work orders met SLA
                    </span>
                </div>

                {/* Stacked distribution bar */}
                <div className="flex h-3 w-full overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--text-secondary)_12%,transparent)]">
                    {counts &&
                        total > 0 &&
                        SEGMENTS.map((seg) => {
                            const value = counts[seg.key];
                            if (!value) return null;
                            return (
                                <div
                                    key={seg.key}
                                    style={{
                                        width: `${(value / total) * 100}%`,
                                        backgroundColor: seg.color,
                                    }}
                                    title={`${seg.label}: ${value}`}
                                />
                            );
                        })}
                </div>

                {/* Legend / counts */}
                <div className="grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3">
                    {SEGMENTS.map((seg) => (
                        <div key={seg.key} className="flex items-center gap-2">
                            <span
                                className="h-2.5 w-2.5 rounded-full"
                                style={{ backgroundColor: seg.color }}
                            />
                            <span className="text-sm text-[var(--text-secondary)]">
                                {seg.label}
                            </span>
                            <span className="ml-auto text-sm font-semibold text-[var(--text-primary)]">
                                {counts ? counts[seg.key] : '—'}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </Card>
    );
}
