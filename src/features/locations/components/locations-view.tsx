'use client';

import { useEffect, useMemo, useState } from 'react';
import { Building2, MapPin, Navigation, Warehouse } from 'lucide-react';

import { autoGridStyle } from '@/components/ui/auto-grid';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { GoogleMap, type MapMarker } from '@/components/ui/google-map';
import { Skeleton } from '@/components/ui/skeleton';
import { StatCard } from '@/components/ui/stat-card';
import { buildSiteGeoIndex } from '@/features/work-orders/lib/work-order-location';
import { useMounted } from '@/hooks/use-mounted';
import { locationsService, type OrgLocation } from '@/services/locations.service';
import { useCustomersStore } from '@/store/customers-store';
import { useWorkOrdersStore } from '@/store/work-orders-store';

function escapeHtml(value: string): string {
    return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

const typeLabel: Record<string, string> = {
    hq: 'Headquarters',
    warehouse: 'Warehouse',
    customer_site: 'Customer Site',
};

/** Locations & delivery points across the network — org facilities plus the
 *  service sites (with their delivery points) that technicians visit. */
export function LocationsView() {
    const mounted = useMounted();
    const customers = useCustomersStore((s) => s.items);
    const workOrders = useWorkOrdersStore((s) => s.items);
    const [facilities, setFacilities] = useState<OrgLocation[]>([]);
    const [loading, setLoading] = useState(true);

    // Facilities carry their own coordinates; customer sites don't, so they
    // borrow a position from a work order at the same site.
    const markers = useMemo<MapMarker[]>(() => {
        const geo = buildSiteGeoIndex(workOrders);
        const out: MapMarker[] = [];

        for (const f of facilities) {
            if (typeof f.lat !== 'number' || typeof f.lng !== 'number') continue;
            out.push({
                id: `facility-${f.id}`,
                lat: f.lat,
                lng: f.lng,
                title: f.name,
                color: '#0f766e',
                infoHtml: `<div style="font-family:system-ui,sans-serif"><strong>${escapeHtml(f.name)}</strong><br/>${escapeHtml([f.address, f.city].filter(Boolean).join(', '))}</div>`,
            });
        }

        for (const c of customers) {
            for (const l of c.locations ?? []) {
                const coords = geo.bySite(l.name, l.city);
                if (!coords) continue;
                out.push({
                    id: `site-${l.id}`,
                    lat: coords.lat,
                    lng: coords.lng,
                    title: l.name,
                    color: '#0369a1',
                    infoHtml: `<div style="font-family:system-ui,sans-serif"><strong>${escapeHtml(l.name)}</strong><br/>${escapeHtml(c.name)}<br/>${escapeHtml([l.address, l.city].filter(Boolean).join(', '))}</div>`,
                });
            }
        }

        return out;
    }, [facilities, customers, workOrders]);

    useEffect(() => {
        let active = true;
        locationsService
            .list()
            .then((all) => {
                if (active) setFacilities(all.filter((l) => l.type !== 'customer_site'));
            })
            .catch(() => {
                if (active) setFacilities([]);
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);

    if (!mounted) {
        return <Skeleton className="h-[420px] w-full" />;
    }

    const sites = customers.flatMap((c) =>
        (c.locations ?? []).map((l) => ({ ...l, customerName: c.name })),
    );
    const deliveryPointCount = sites.reduce(
        (sum, s) => sum + s.deliveryPoints.length,
        0,
    );

    return (
        <div className="space-y-6">
            <div style={autoGridStyle(220)}>
                <StatCard
                    title="Facilities"
                    value={String(facilities.length)}
                    icon={Warehouse}
                />
                <StatCard
                    title="Service Sites"
                    value={String(sites.length)}
                    icon={MapPin}
                />
                <StatCard
                    title="Delivery Points"
                    value={String(deliveryPointCount)}
                    icon={Navigation}
                />
            </div>

            {/* Network map — facilities plus service sites with known coordinates */}
            <div className="space-y-2">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    Network map
                </h3>
                <GoogleMap markers={markers} className="min-h-[380px]" />
            </div>

            {/* Org facilities */}
            <div className="space-y-3">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    Facilities
                </h3>
                {loading ? (
                    <Skeleton className="h-24 w-full" />
                ) : facilities.length === 0 ? (
                    <Card>
                        <p className="py-6 text-center text-sm text-[var(--text-secondary)]">
                            No facilities on file yet.
                        </p>
                    </Card>
                ) : (
                    <div style={autoGridStyle(280)}>
                        {facilities.map((f) => (
                            <Card key={f.id} className="space-y-2">
                                <div className="flex items-start gap-3">
                                    <span className="mt-0.5 flex h-10 w-10 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-[var(--primary)]">
                                        <Building2 size={18} />
                                    </span>
                                    <div className="min-w-0">
                                        <p className="font-semibold text-[var(--text-primary)]">
                                            {f.name}
                                        </p>
                                        <p className="text-sm text-[var(--text-secondary)]">
                                            {[f.address, f.city]
                                                .filter(Boolean)
                                                .join(', ') || '—'}
                                        </p>
                                    </div>
                                </div>
                                <Badge variant="neutral">
                                    {typeLabel[f.type] ?? f.type}
                                </Badge>
                            </Card>
                        ))}
                    </div>
                )}
            </div>

            {/* Service sites + delivery points */}
            <div className="space-y-3">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    Service sites &amp; delivery points
                </h3>
                {sites.length === 0 ? (
                    <Card>
                        <p className="py-6 text-center text-sm text-[var(--text-secondary)]">
                            No service sites yet.
                        </p>
                    </Card>
                ) : (
                    <div className="space-y-4">
                        {sites.map((s) => (
                            <Card key={s.id} className="space-y-3">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex items-start gap-3">
                                        <span className="mt-0.5 flex h-10 w-10 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-[var(--primary)]">
                                            <MapPin size={18} />
                                        </span>
                                        <div>
                                            <p className="font-semibold text-[var(--text-primary)]">
                                                {s.name}
                                            </p>
                                            <p className="text-sm text-[var(--text-secondary)]">
                                                {[s.address, s.city]
                                                    .filter(Boolean)
                                                    .join(', ') || '—'}
                                            </p>
                                        </div>
                                    </div>
                                    <Badge variant="neutral">
                                        {s.customerName}
                                    </Badge>
                                </div>

                                <div>
                                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
                                        Delivery Points ({s.deliveryPoints.length})
                                    </p>
                                    <div className="flex flex-wrap gap-2">
                                        {s.deliveryPoints.map((dp) => (
                                            <span
                                                key={dp.id}
                                                className="inline-flex items-center gap-1.5 rounded-full bg-[color-mix(in_srgb,var(--text-secondary)_12%,transparent)] px-2.5 py-1 text-xs text-[var(--text-primary)]"
                                            >
                                                <Navigation
                                                    size={11}
                                                    className="text-[var(--primary)]"
                                                />
                                                {dp.name}
                                            </span>
                                        ))}
                                        {s.deliveryPoints.length === 0 && (
                                            <span className="text-xs text-[var(--text-secondary)]">
                                                No delivery points
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
