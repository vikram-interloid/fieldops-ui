'use client';

import { useEffect, useRef, useState } from 'react';

import { useAuthStore } from '@/store/auth-store';
import { useCustomersStore } from '@/store/customers-store';
import { useTechniciansStore } from '@/store/technicians-store';
import { useAssetsStore } from '@/store/assets-store';
import { useInventoryStore } from '@/store/inventory-store';
import { useWorkOrdersStore } from '@/store/work-orders-store';
import { useCasesStore } from '@/store/cases-store';
import { useNotificationsStore } from '@/store/notifications-store';
import { useSlaStore } from '@/store/sla-store';
import { useOperatorsStore } from '@/store/operators-store';

/**
 * Hydrates every feature store from the API once the user is authenticated.
 * Reference data (customers, technicians, assets) is loaded first so that the
 * relational stores (work orders, cases) can resolve names -> ids on writes.
 *
 * Returns `booting` — true from the moment a token appears until the reference
 * fetches settle. This is the app's real startup latency (roughly ten API
 * calls), so it's what a full-page loader should wait on.
 */
export function useBootstrapData(): { booting: boolean } {
    // Key off the access token, not just `isAuthenticated`: the token is what
    // authorizes the API calls, and this guarantees we (re)load once per token
    // — including the fresh token minted at login — rather than a one-shot ref
    // that can fire before the token is usable.
    const token = useAuthStore((s) => s.accessToken);
    const loadedFor = useRef<string | null>(null);
    const [booting, setBooting] = useState(false);

    useEffect(() => {
        if (!token || loadedFor.current === token) return;
        loadedFor.current = token;
        setBooting(true);

        const refData = [
            useCustomersStore.getState().fetch(),
            useTechniciansStore.getState().fetch(),
            useAssetsStore.getState().fetch(),
        ];

        // Release the loader once reference data is in — the remaining fetches
        // fill in behind per-widget skeletons rather than holding the app back.
        // `allSettled` means a failing endpoint can't strand us on the loader.
        void Promise.allSettled(refData).then(() => {
            setBooting(false);
            void useWorkOrdersStore.getState().fetch();
            void useCasesStore.getState().fetch();
        });

        void useInventoryStore.getState().fetch();
        void useNotificationsStore.getState().fetch();
        void useSlaStore.getState().fetchPolicies();
        void useOperatorsStore.getState().fetch();
    }, [token]);

    return { booting };
}
