'use client';

import { useEffect, useMemo, useState } from 'react';
import { useMounted } from '@/hooks/use-mounted';
import { useOrgVerificationStore } from '@/store/org-verification-store';
import {
    VerificationsFilterBar,
    type VerificationFilter,
} from './verifications-filter-bar';
import { VerificationsSkeleton } from './verifications-skeleton';
import { VerificationsEmptyState } from './verifications-empty-state';
import { VerificationCard } from './verification-card';

export function VerificationsView() {
    const mounted = useMounted();
    const items = useOrgVerificationStore((s) => s.items);
    const loading = useOrgVerificationStore((s) => s.loading);
    const hydrated = useOrgVerificationStore((s) => s.hydrated);
    const fetch = useOrgVerificationStore((s) => s.fetch);
    const setStatus = useOrgVerificationStore((s) => s.setStatus);

    const [filter, setFilter] = useState<VerificationFilter>('pending');
    const [busyId, setBusyId] = useState<string | null>(null);

    useEffect(() => {
        if (!hydrated) void fetch();
    }, [hydrated, fetch]);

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
        id: string,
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

    let content: React.ReactNode;
    if (isLoading) {
        content = <VerificationsSkeleton />;
    } else if (visible.length === 0) {
        content = <VerificationsEmptyState filter={filter} />;
    } else {
        content = (
            <div className="space-y-3">
                {visible.map((org) => (
                    <VerificationCard
                        key={org.id}
                        org={org}
                        isBusy={busyId === org.id}
                        onDecide={decide}
                    />
                ))}
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <VerificationsFilterBar
                filter={filter}
                tenants={tenants}
                loading={loading}
                onFilterChange={setFilter}
            />
            {content}
        </div>
    );
}
