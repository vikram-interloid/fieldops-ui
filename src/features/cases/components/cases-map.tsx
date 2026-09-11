'use client';

import { useMemo } from 'react';

import { GoogleMap, type MapMarker } from '@/components/ui/google-map';
import { buildSiteGeoIndex } from '@/features/work-orders/lib/work-order-location';
import { useWorkOrdersStore } from '@/store/work-orders-store';

import type { ServiceCase } from '../data/cases';

/** Marker colour per case status — resolved hex (Maps SVG can't read CSS vars). */
const STATUS_COLOR: Record<string, string> = {
    New: '#0f766e',
    'In Review': '#b45309',
    Converted: '#15803d',
    Rejected: '#6b7280',
};

function escapeHtml(value: string): string {
    return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

type Props = Readonly<{
    cases: ServiceCase[];
    className?: string;
    onSelect?: (id: string) => void;
}>;

/**
 * Cases store only a location string, so coordinates are borrowed from a work
 * order that shares the same customer or location. Cases with no resolvable
 * position are counted and reported rather than plotted at a guessed spot.
 */
export function CasesMap({ cases, className, onSelect }: Props) {
    const workOrders = useWorkOrdersStore((s) => s.items);

    const markers = useMemo<MapMarker[]>(() => {
        const geo = buildSiteGeoIndex(workOrders);
        const out: MapMarker[] = [];
        for (const c of cases) {
            const coords = geo.byCase(c.customerName, c.location);
            if (!coords) continue;
            out.push({
                id: c.id,
                lat: coords.lat,
                lng: coords.lng,
                title: `${c.customerName} — ${c.serviceType}`,
                color: STATUS_COLOR[c.status] ?? '#0f766e',
                infoHtml: `
                    <div style="font-family:system-ui,sans-serif;min-width:200px;max-width:260px">
                      <div style="font-weight:600;margin-bottom:2px">${escapeHtml(c.customerName)}</div>
                      <div style="font-size:13px;margin-bottom:6px">${escapeHtml(c.serviceType)}</div>
                      <div style="font-size:12px;color:#555">${escapeHtml(c.location)}</div>
                      <div style="font-size:12px;margin-top:6px">
                        <strong>${escapeHtml(c.status)}</strong> · ${escapeHtml(c.priority)}
                      </div>
                    </div>`,
            });
        }
        return out;
    }, [cases, workOrders]);

    const unplotted = cases.length - markers.length;

    return (
        <div className="space-y-2">
            <GoogleMap
                markers={markers}
                className={className}
                onMarkerClick={onSelect}
            />

            {unplotted > 0 && (
                <p className="text-xs text-[var(--text-secondary)]">
                    {markers.length} of {cases.length} plotted — {unplotted} case
                    {unplotted === 1 ? ' has' : 's have'} no matching site
                    coordinates.
                </p>
            )}
        </div>
    );
}
