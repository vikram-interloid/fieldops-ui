'use client';

import { useEffect, useRef } from 'react';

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
 */
export function useBootstrapData() {
    // Key off the access token, not just `isAuthenticated`: the token is what
    // authorizes the API calls, and this guarantees we (re)load once per token
    // — including the fresh token minted at login — rather than a one-shot ref
    // that can fire before the token is usable.
    const token = useAuthStore((s) => s.accessToken);
    const loadedFor = useRef<string | null>(null);

    useEffect(() => {
        if (!token || loadedFor.current === token) return;
        loadedFor.current = token;

        const refData = [
            useCustomersStore.getState().fetch(),
            useTechniciansStore.getState().fetch(),
            useAssetsStore.getState().fetch(),
        ];

        void Promise.allSettled(refData).then(() => {
            void useWorkOrdersStore.getState().fetch();
            void useCasesStore.getState().fetch();
        });

        void useInventoryStore.getState().fetch();
        void useNotificationsStore.getState().fetch();
        void useSlaStore.getState().fetchPolicies();
        void useOperatorsStore.getState().fetch();
    }, [token]);
}
