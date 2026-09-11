'use client';

import { useState } from 'react';
import { List, MapPin } from 'lucide-react';

import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { ViewToggle } from '@/components/ui/view-toggle';
import { CasesMap } from '@/features/cases/components/cases-map';
import { CasesQueue } from '@/features/cases/components/cases-queue';
import { useCasesStore } from '@/store/cases-store';

export default function CasesPage() {
    const [view, setView] = useState<'queue' | 'map'>('queue');
    const cases = useCasesStore((s) => s.items);

    return (
        <PageContainer>
            <div className="space-y-6">
                <PageHeader
                    title="Cases"
                    description="Review customer service requests and convert them into work orders."
                    action={
                        <ViewToggle
                            value={view}
                            onChange={setView}
                            options={[
                                { value: 'queue', label: 'Queue', icon: List },
                                { value: 'map', label: 'Map', icon: MapPin },
                            ]}
                        />
                    }
                />
                {view === 'queue' ? (
                    <CasesQueue />
                ) : (
                    <CasesMap cases={cases} className="min-h-[520px]" />
                )}
            </div>
        </PageContainer>
    );
}
