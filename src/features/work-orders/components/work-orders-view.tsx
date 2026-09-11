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

    return (
        <div className="flex h-full min-h-0 flex-col gap-3">
            <div className="flex shrink-0 justify-end">
                <ViewToggle
                    value={view}
                    onChange={setView}
                    options={[
                        { value: 'table', label: 'Table', icon: List },
                        { value: 'map', label: 'Map', icon: MapPin },
                    ]}
                />
            </div>

            {view === 'table' ? (
                <WorkOrdersTable />
            ) : (
                <div className="min-h-0 flex-1 overflow-auto">
                    <WorkOrdersMap
                        workOrders={items}
                        className="min-h-[520px] h-full"
                    />
                </div>
            )}
        </div>
    );
}
