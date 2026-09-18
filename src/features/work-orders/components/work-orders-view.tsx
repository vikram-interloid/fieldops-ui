'use client';

import { useState } from 'react';
import { List, MapPin } from 'lucide-react';

import { ViewToggle } from '@/components/ui/view-toggle';
import { useWorkOrdersStore } from '@/store/work-orders-store';

import { WorkOrdersMap } from './work-orders-map';
import { WorkOrdersTable } from './work-orders-table';

type View = 'table' | 'map';

/** Work orders as a filterable table or a geographic map of their sites. */
export function WorkOrdersView() {
    const [view, setView] = useState<View>('table');
    const items = useWorkOrdersStore((s) => s.items);

    const viewToggle = (
        <ViewToggle
            value={view}
            onChange={setView}
            options={[
                { value: 'table', label: 'Table', icon: List },
                { value: 'map', label: 'Map', icon: MapPin },
            ]}
        />
    );

    return (
        <div className="flex h-full min-h-0 flex-col gap-3">
            {view === 'table' ? (
                <WorkOrdersTable toolbarEnd={viewToggle} />
            ) : (
                <div className="flex flex-col gap-3">
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 shadow-xs">
                        <div className="text-sm font-medium text-[var(--text-secondary)]">
                            Showing {items.length} work order sites on map
                        </div>
                        <div className="flex items-center gap-2">
                            {viewToggle}
                        </div>
                    </div>
                    <div className="min-h-0 flex-1 overflow-auto">
                        <WorkOrdersMap
                            workOrders={items}
                            className="min-h-[520px] h-full"
                        />
                    </div>
                </div>
            )}
        </div>
    );
}
