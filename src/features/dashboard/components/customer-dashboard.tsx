'use client';

import Link from 'next/link';
import { Boxes, LifeBuoy, MapPin, Navigation } from 'lucide-react';

import { autoGridStyle } from '@/components/ui/auto-grid';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { StatCard } from '@/components/ui/stat-card';
import { caseStatusVariant } from '@/features/cases/lib/badges';
import { priorityVariant } from '@/features/work-orders/lib/badges';
import { useMounted } from '@/hooks/use-mounted';
import { useAssetsStore } from '@/store/assets-store';
import { useAuthStore } from '@/store/auth-store';
import { useCasesStore } from '@/store/cases-store';
import { useCustomersStore } from '@/store/customers-store';
import { findCustomerByName } from '@/features/customers/data/customers';

const CLOSED = ['resolved', 'closed', 'cancelled'];

/** Customer-scoped dashboard: only the signed-in customer's own information. */
export function CustomerDashboard({ customerName }: { customerName: string }) {
    const mounted = useMounted();
    const cases = useCasesStore((s) => s.items);
    const assets = useAssetsStore((s) => s.items);
    const customers = useCustomersStore((s) => s.items);

    if (!mounted) {
        return <Skeleton className="h-[420px] w-full" />;
    }

    const myCases = cases.filter((c) => c.customerName === customerName);
    const openCases = myCases.filter(
        (c) => !CLOSED.includes(String(c.status).toLowerCase()),
    );
    const myAssets = assets.filter((a) => a.customer === customerName);
    const customer = findCustomerByName(customers, customerName);
    const locations = customer?.locations ?? [];
    const deliveryPoints = locations.reduce(
        (sum, l) => sum + l.deliveryPoints.length,
        0,
    );
    const recent = [...myCases].slice(0, 5);

    return (
        <div className="space-y-6">
            <div style={autoGridStyle(220)}>
                <StatCard
                    title="Open Cases"
                    value={String(openCases.length)}
                    icon={LifeBuoy}
                />
                <StatCard
                    title="Assets"
                    value={String(myAssets.length)}
                    icon={Boxes}
                />
                <StatCard
                    title="Sites"
                    value={String(locations.length)}
                    icon={MapPin}
                />
                <StatCard
                    title="Delivery Points"
                    value={String(deliveryPoints)}
                    icon={Navigation}
                />
            </div>

            <Card className="space-y-4">
                <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                        Recent cases
                    </h3>
                    <Link
                        href="/my-cases"
                        className="text-sm font-medium text-[var(--primary)] hover:underline"
                    >
                        View all
                    </Link>
                </div>

                {recent.length === 0 ? (
                    <p className="py-8 text-center text-sm text-[var(--text-secondary)]">
                        No cases yet. Raise one from “My Cases” to get help.
                    </p>
                ) : (
                    <div className="space-y-2">
                        {recent.map((c) => (
                            <div
                                key={c.id}
                                className="flex items-start justify-between gap-4 rounded-lg border border-[var(--border-subtle)] px-3 py-2"
                            >
                                <div className="min-w-0 space-y-0.5">
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-medium text-[var(--text-secondary)]">
                                            {c.id}
                                        </span>
                                        <Badge variant={priorityVariant[c.priority]}>
                                            {c.priority}
                                        </Badge>
                                    </div>
                                    <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                                        {c.subject}
                                    </p>
                                </div>
                                <Badge variant={caseStatusVariant[c.status]}>
                                    {c.status}
                                </Badge>
                            </div>
                        ))}
                    </div>
                )}
            </Card>
        </div>
    );
}
