'use client';

import { useState } from 'react';
import { Users } from 'lucide-react';

import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { DispatchBoard } from '@/features/dispatch/components/dispatch-board';
import { TechnicianAvailability } from '@/features/dispatch/components/technician-availability';

export default function DispatchPage() {
    const [availabilityOpen, setAvailabilityOpen] = useState(true);

    return (
        <PageContainer>
            <div className="space-y-6">
                <PageHeader
                    title="Dispatch"
                    description="Drag a job between columns to reschedule it, or assign a technician from its menu."
                />

                <div className="flex flex-col gap-6 2xl:flex-row">
                    <div className="min-w-0 flex-1">
                        <DispatchBoard />
                    </div>

                    {availabilityOpen ? (
                        <div className="h-[calc(100vh-15rem)] min-h-[420px] w-full shrink-0 2xl:w-80">
                            <TechnicianAvailability
                                onCollapse={() => setAvailabilityOpen(false)}
                            />
                        </div>
                    ) : (
                        <button
                            type="button"
                            onClick={() => setAvailabilityOpen(true)}
                            className="inline-flex items-center gap-2 self-start rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 py-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] 2xl:flex-col 2xl:gap-3 2xl:px-2 2xl:py-3"
                        >
                            <Users size={16} />
                            <span className="2xl:[writing-mode:vertical-rl]">
                                Availability
                            </span>
                        </button>
                    )}
                </div>
            </div>
        </PageContainer>
    );
}
