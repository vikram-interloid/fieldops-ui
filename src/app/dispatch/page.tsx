'use client';

import { useState } from 'react';
import { CalendarRange, LayoutGrid, MapPin, Users, Wand2 } from 'lucide-react';

import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { ViewToggle } from '@/components/ui/view-toggle';
import { DispatchBoard } from '@/features/dispatch/components/dispatch-board';
import { AutoScheduleView } from '@/features/dispatch/components/auto-schedule-view';
import { TimelineBoard } from '@/features/dispatch/components/timeline-board';
import { TechnicianAvailability } from '@/features/dispatch/components/technician-availability';
import { WorkOrdersMap } from '@/features/work-orders/components/work-orders-map';
import { useWorkOrdersStore } from '@/store/work-orders-store';

export default function DispatchPage() {
    const [availabilityOpen, setAvailabilityOpen] = useState(true);
    const [view, setView] = useState<'board' | 'timeline' | 'map' | 'auto'>(
        'board',
    );
    const items = useWorkOrdersStore((s) => s.items);

    return (
        <PageContainer>
            <div className="space-y-6">
                <PageHeader
                    title="Dispatch"
                    description="Drag a job between columns to reschedule it, or assign a technician from its menu."
                    action={
                        <ViewToggle
                            value={view}
                            onChange={setView}
                            options={[
                                { value: 'board', label: 'Board', icon: LayoutGrid },
                                { value: 'timeline', label: 'Timeline', icon: CalendarRange },
                                { value: 'auto', label: 'Auto-schedule', icon: Wand2 },
                                { value: 'map', label: 'Map', icon: MapPin },
                            ]}
                        />
                    }
                />

                <div className="flex flex-col gap-6 2xl:flex-row">
                    <div className="min-w-0 flex-1">
                        {view === 'board' && <DispatchBoard />}
                        {view === 'timeline' && <TimelineBoard />}
                        {view === 'auto' && <AutoScheduleView />}
                        {view === 'map' && (
                            <WorkOrdersMap
                                workOrders={items}
                                className="h-[calc(100vh-12rem)] min-h-[420px]"
                            />
                        )}
                    </div>

                    {availabilityOpen ? (
                        <div className="h-[calc(100vh-9rem)] min-h-[420px] w-full shrink-0 2xl:w-80">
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
