'use client';

import { useMemo } from 'react';

import { GoogleMap, type MapMarker } from '@/components/ui/google-map';

import type { WorkOrder } from '../data/work-orders';
import { formatSiteAddress, mappableWorkOrders } from '../lib/work-order-location';

/** Marker colour per status — resolved hex, since the Maps SVG can't read CSS vars. */
const STATUS_COLOR: Record<string, string> = {
    Open: '#0f766e',
    Scheduled: '#0369a1',
    'In Progress': '#b45309',
    Overdue: '#b91c1c',
    Completed: '#15803d',
    Cancelled: '#6b7280',
};

function escapeHtml(value: string): string {
    return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

type Props = Readonly<{
    workOrders: WorkOrder[];
    className?: string;
    onSelect?: (id: string) => void;
}>;

export function WorkOrdersMap({ workOrders, className, onSelect }: Props) {
    const markers = useMemo<MapMarker[]>(
        () =>
            mappableWorkOrders(workOrders).map(({ order, lat, lng }) => ({
                id: order.id,
                lat,
                lng,
                title: `${order.workOrderNo} — ${order.customer}`,
                color: STATUS_COLOR[order.status] ?? '#0f766e',
                infoHtml: `
                    <div style="font-family:system-ui,sans-serif;min-width:200px;max-width:260px">
                      <div style="font-weight:600;margin-bottom:2px">${escapeHtml(order.workOrderNo)}</div>
                      <div style="font-size:13px;margin-bottom:6px">${escapeHtml(order.customer)}</div>
                      <div style="font-size:12px;color:#555">${escapeHtml(order.site?.name ?? order.location ?? '')}</div>
                      <div style="font-size:12px;color:#777">${escapeHtml(formatSiteAddress(order.site))}</div>
                      <div style="font-size:12px;margin-top:6px">
                        <strong>${escapeHtml(order.status)}</strong> · ${escapeHtml(order.priority)}
                        ${order.technician ? ` · ${escapeHtml(order.technician)}` : ''}
                      </div>
                    </div>`,
            })),
        [workOrders],
    );

    const unmappable = workOrders.length - markers.length;

    return (
        <div className="space-y-2">
            <GoogleMap
                markers={markers}
                className={className}
                onMarkerClick={onSelect}
            />

            {unmappable > 0 && (
                <p className="text-xs text-[var(--text-secondary)]">
                    {markers.length} of {workOrders.length} plotted —{' '}
                    {unmappable} work order{unmappable === 1 ? ' has' : 's have'}{' '}
                    no site coordinates.
                </p>
            )}
        </div>
    );
}
