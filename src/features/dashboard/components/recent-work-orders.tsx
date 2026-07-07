'use client';

import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useMounted } from '@/hooks/use-mounted';
import { statusVariant } from '@/features/work-orders/lib/badges';
import { useWorkOrdersStore } from '@/store/work-orders-store';

import type { DashboardFilters } from './dashboard-filters';
import { matchesFilters } from './dashboard-filters';

export function RecentWorkOrders({ filters }: { filters: DashboardFilters }) {
    const mounted = useMounted();
    const orders = useWorkOrdersStore((s) => s.items);

    const visible = orders.filter((o) => matchesFilters(o, filters)).slice(0, 6);

    return (
        <Card hover className="h-full">
            <div className="space-y-6">
                <div className="flex items-baseline justify-between">
                    <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                        Recent Work Orders
                    </h3>
                    <span className="text-sm text-[var(--text-secondary)]">
                        {mounted ? visible.length : 0} shown
                    </span>
                </div>

                {!mounted ? (
                    <div className="space-y-2">
                        {Array.from({ length: 4 }).map((_, i) => (
                            <Skeleton key={i} className="h-12 w-full" />
                        ))}
                    </div>
                ) : visible.length === 0 ? (
                    <p className="py-8 text-center text-sm text-[var(--text-secondary)]">
                        No work orders match these filters.
                    </p>
                ) : (
                    <div className="space-y-1">
                        {visible.map((order) => (
                            <div
                                key={order.id}
                                className="
                                    flex items-center justify-between rounded-xl px-3 py-3
                                    transition-colors
                                    hover:bg-[color-mix(in_srgb,var(--primary)_6%,transparent)]
                                "
                            >
                                <div>
                                    <div className="font-medium text-[var(--text-primary)]">
                                        {order.id}
                                    </div>
                                    <div className="text-sm text-[var(--text-secondary)]">
                                        {order.customer}
                                    </div>
                                </div>

                                <Badge variant={statusVariant[order.status]}>
                                    {order.status}
                                </Badge>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </Card>
    );
}
