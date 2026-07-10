'use client';

import { useEffect } from 'react';
import { MapPin, Navigation, PackageCheck } from 'lucide-react';

import { autoGridStyle } from '@/components/ui/auto-grid';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { StatCard } from '@/components/ui/stat-card';
import { useMounted } from '@/hooks/use-mounted';
import { useAuthStore } from '@/store/auth-store';
import { useCustomersStore } from '@/store/customers-store';
import { findCustomerByName } from '@/features/customers/data/customers';

export function DeliveryLocationsView() {
    const mounted = useMounted();
    const customers = useCustomersStore((s) => s.items);
    const hydrated = useCustomersStore((s) => s.hydrated);
    const fetch = useCustomersStore((s) => s.fetch);
    const customerName = useAuthStore((s) => s.user?.customerName ?? '');

    useEffect(() => {
        if (!hydrated) void fetch();
    }, [hydrated, fetch]);

    const customer = findCustomerByName(customers, customerName);
    const locations = customer?.locations ?? [];
    const deliveryTotal = locations.reduce(
        (sum, l) => sum + l.deliveryPoints.length,
        0,
    );

    if (!mounted) {
        return (
            <div style={autoGridStyle(320)}>
                {Array.from({ length: 3 }).map((_, i) => (
                    <Card key={i}>
                        <Skeleton className="h-40 w-full" />
                    </Card>
                ))}
            </div>
        );
    }

    if (locations.length === 0) {
        return (
            <Card>
                <div className="py-10 text-center text-sm text-[var(--text-secondary)]">
                    No delivery locations yet. Add sites under Locations and their
                    delivery points will appear here.
                </div>
            </Card>
        );
    }

    return (
        <div className="space-y-5">
            <div style={autoGridStyle(220)}>
                <StatCard
                    title="Sites"
                    value={String(locations.length)}
                    icon={MapPin}
                />
                <StatCard
                    title="Delivery points"
                    value={String(deliveryTotal)}
                    icon={PackageCheck}
                />
            </div>

            <div style={autoGridStyle(320)}>
                {locations.map((loc) => (
                    <Card key={loc.id} className="flex flex-col gap-3">
                        <div>
                            <h3 className="font-semibold text-[var(--text-primary)]">
                                {loc.name}
                            </h3>
                            <p className="flex items-center gap-1 text-sm text-[var(--text-secondary)]">
                                <MapPin size={13} />
                                {loc.address}, {loc.city}
                            </p>
                        </div>

                        <div className="space-y-1.5">
                            <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-secondary)]">
                                Delivery points ({loc.deliveryPoints.length})
                            </p>
                            {loc.deliveryPoints.length === 0 ? (
                                <p className="text-sm text-[var(--text-secondary)]">
                                    None yet.
                                </p>
                            ) : (
                                <div className="flex flex-col gap-1.5">
                                    {loc.deliveryPoints.map((dp) => (
                                        <div
                                            key={dp.id}
                                            className="flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-sm text-[var(--text-primary)]"
                                        >
                                            <Navigation
                                                size={14}
                                                className="text-[var(--primary)]"
                                            />
                                            {dp.name}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <Badge variant="neutral">{loc.city}</Badge>
                    </Card>
                ))}
            </div>
        </div>
    );
}
