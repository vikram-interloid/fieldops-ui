'use client';

import { autoGridStyle } from '@/components/ui/auto-grid';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { FadeItem, Stagger } from '@/components/ui/motion';
import { useMounted } from '@/hooks/use-mounted';
import { useTechniciansStore } from '@/store/technicians-store';

import { TechnicianCard } from './technician-card';

export function TechnicianGrid() {
    const mounted = useMounted();
    const technicians = useTechniciansStore((s) => s.items);

    if (!mounted) {
        return (
            <div style={autoGridStyle(300)}>
                {Array.from({ length: 6 }).map((_, i) => (
                    <Card key={i}>
                        <Skeleton className="h-28 w-full" />
                    </Card>
                ))}
            </div>
        );
    }

    if (technicians.length === 0) {
        return (
            <Card>
                <p className="py-8 text-center text-sm text-[var(--text-secondary)]">
                    No technicians yet. Add your first one to get started.
                </p>
            </Card>
        );
    }

    return (
        <Stagger style={autoGridStyle(300)}>
            {technicians.map((technician) => (
                <FadeItem key={technician.id}>
                    <TechnicianCard technician={technician} />
                </FadeItem>
            ))}
        </Stagger>
    );
}
