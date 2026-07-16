'use client';

import { useEffect, useMemo, useState } from 'react';
import {
    Building2,
    Check,
    MapPin,
    ShieldCheck,
    ShieldX,
    X,
} from 'lucide-react';

import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/cn';
import { useMounted } from '@/hooks/use-mounted';
import { useOrgVerificationStore } from '@/store/org-verification-store';
import type { ReviewableOrg } from '@/services/org-verification.service';

const statusVariant: Record<ReviewableOrg['verificationStatus'], BadgeVariant> =
    {
        pending: 'warning',
        verified: 'success',
        rejected: 'danger',
    };

type Filter = 'pending' | 'verified' | 'rejected' | 'all';
const FILTERS: Filter[] = ['pending', 'verified', 'rejected', 'all'];

function locationLine(org: ReviewableOrg): string {
    const loc = org.locations?.[0];
    if (loc) {
        return [loc.address, loc.city, loc.region ?? loc.state, loc.country]
            .filter(Boolean)
            .join(', ');
    }
    return org.region ?? '—';
}

export function VerificationsView() {
    const mounted = useMounted();
    const items = useOrgVerificationStore((s) => s.items);
    const loading = useOrgVerificationStore((s) => s.loading);
    const hydrated = useOrgVerificationStore((s) => s.hydrated);
    const fetch = useOrgVerificationStore((s) => s.fetch);
    const setStatus = useOrgVerificationStore((s) => s.setStatus);

    const [filter, setFilter] = useState<Filter>('pending');
    const [busyId, setBusyId] = useState<number | null>(null);

    useEffect(() => {
        if (!hydrated) void fetch();
    }, [hydrated, fetch]);

    // Only tenant orgs need review — the platform org is always verified.
    const tenants = useMemo(
        () => items.filter((o) => o.type !== 'platform'),
        [items],
    );
    const visible = useMemo(
        () =>
            filter === 'all'
                ? tenants
                : tenants.filter((o) => o.verificationStatus === filter),
        [tenants, filter],
    );

    const decide = async (
        id: number,
        status: 'verified' | 'rejected' | 'pending',
    ) => {
        setBusyId(id);
        try {
            await setStatus(id, status);
        } finally {
            setBusyId(null);
        }
    };

    const isLoading = !mounted || (loading && items.length === 0);

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                    {FILTERS.map((f) => {
                        const count =
                            f === 'all'
                                ? tenants.length
                                : tenants.filter(
                                      (o) => o.verificationStatus === f,
                                  ).length;
                        const active = filter === f;
                        return (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={cn(
                                    'rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-colors',
                                    active
                                        ? 'bg-[var(--primary)] text-white'
                                        : 'border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                                )}
                            >
                                {f} ({count})
                            </button>
                        );
                    })}
                </div>
                {loading && items.length > 0 && (
                    <Spinner size={16} label="Refreshing…" />
                )}
            </div>

            {isLoading ? (
                <div className="space-y-3">
                    {Array.from({ length: 3 }).map((_, i) => (
                        <Card key={i}>
                            <Skeleton className="h-20 w-full" />
                        </Card>
                    ))}
                </div>
            ) : visible.length === 0 ? (
                <Card>
                    <div className="flex flex-col items-center gap-2 py-12 text-center">
                        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--primary)_10%,transparent)] text-[var(--primary)]">
                            <ShieldCheck size={22} />
                        </span>
                        <p className="text-sm font-medium text-[var(--text-primary)]">
                            {filter === 'pending'
                                ? 'No organizations pending verification'
                                : 'Nothing here'}
                        </p>
                        <p className="text-sm text-[var(--text-secondary)]">
                            New customer and operator sign-ups appear here for
                            review.
                        </p>
                    </div>
                </Card>
            ) : (
                <div className="space-y-3">
                    {visible.map((org) => (
                        <Card key={org.id} hover>
                            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                                <div className="min-w-0 space-y-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="font-semibold text-[var(--text-primary)]">
                                            {org.name}
                                        </span>
                                        <Badge variant="primary">
                                            <span className="capitalize">
                                                {org.type}
                                            </span>
                                        </Badge>
                                        <Badge
                                            variant={
                                                statusVariant[
                                                    org.verificationStatus
                                                ]
                                            }
                                        >
                                            {org.verificationStatus}
                                        </Badge>
                                    </div>
                                    <p className="flex items-center gap-1.5 text-sm text-[var(--text-secondary)]">
                                        <MapPin size={14} className="shrink-0" />
                                        <span className="truncate">
                                            {locationLine(org)}
                                        </span>
                                    </p>
                                    {(org.industry || org.region) && (
                                        <p className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                                            <Building2
                                                size={13}
                                                className="shrink-0"
                                            />
                                            {[org.industry, org.region]
                                                .filter(Boolean)
                                                .join(' · ')}
                                        </p>
                                    )}
                                </div>

                                <div className="flex shrink-0 flex-wrap gap-2">
                                    {org.verificationStatus !== 'verified' && (
                                        <Button
                                            size="sm"
                                            loading={busyId === org.id}
                                            onClick={() =>
                                                decide(org.id, 'verified')
                                            }
                                        >
                                            <Check size={15} />
                                            Verify
                                        </Button>
                                    )}
                                    {org.verificationStatus !== 'rejected' && (
                                        <Button
                                            size="sm"
                                            variant="danger"
                                            loading={busyId === org.id}
                                            onClick={() =>
                                                decide(org.id, 'rejected')
                                            }
                                        >
                                            <ShieldX size={15} />
                                            Reject
                                        </Button>
                                    )}
                                    {org.verificationStatus !== 'pending' && (
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            loading={busyId === org.id}
                                            onClick={() =>
                                                decide(org.id, 'pending')
                                            }
                                        >
                                            <X size={15} />
                                            Reset
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
