'use client';

import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useMounted } from '@/hooks/use-mounted';
import { statusVariant } from '@/features/work-orders/lib/badges';
import { useWorkOrdersStore } from '@/store/work-orders-store';

import type { DashboardFilters } from '../../dashboard-filters';
import { matchesFilters } from '../../dashboard-filters';

import { ChevronRight } from 'lucide-react';

export function RecentWorkOrdersTable({ filters }: { filters: DashboardFilters }) {
    const mounted = useMounted();
    const orders = useWorkOrdersStore((s) => s.items);

    const visible = orders.filter((o) => matchesFilters(o, filters)).slice(0, 6);

    return (
        <>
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
                <div>
                    {visible.map((order) => (
                        <div
                            key={order.id}
                            className="
                                flex items-center justify-between
                                rounded-lg
                                border border-[var(--border-subtle)]
                                bg-[color-mix(in_srgb,var(--surface)_96%,var(--background))]
                                px-3
                                py-2.5
                                transition-all
                                hover:border-[var(--primary-light)]
                                hover:bg-[color-mix(in_srgb,var(--primary)_5%,transparent)]
                                "
                        >
                            <div>
                                <div className="font-semibold text-sm">
                                    {order.workOrderNo}
                                </div>
                                <div className="text-xs text-[var(--text-secondary)]">
                                    {order.customer}
                                    <span className="mx-2">•</span>
                                    {order.createdAt
                                        ? formatDateTime(order.createdAt)
                                        : "-"}
                                </div>
                            </div>

                            <div className="flex items-center gap-3 shrink-0">
                                <Badge variant={statusVariant[order.status]}>
                                    {order.status}
                                </Badge>
                                <ChevronRight className="size-4 text-[var(--text-secondary)]" />
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </>
    );
}

export function formatDateTime(date: Date | string) {
    return new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
    }).format(new Date(date));
}
