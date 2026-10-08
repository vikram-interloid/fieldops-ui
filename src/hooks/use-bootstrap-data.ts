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
import { orgVerificationService } from '@/services/org-verification.service';

export function useBootstrapData(): { booting: boolean } {
    const token = useAuthStore((s) => s.accessToken);
    const loadedFor = useRef<string | null>(null);
    const [booting, setBooting] = useState(false);

    useEffect(() => {
        if (!token || loadedFor.current === token) return;
        loadedFor.current = token;
        setBooting(true);

        const syncCurrentOrg = async () => {
            try {
                const org = await orgVerificationService.getCurrentOrg();
                if (org.verificationStatus) {
                    useAuthStore.getState().updateUser({
                        verificationStatus: org.verificationStatus,
                        organizationName: org.name || undefined,
                    })
                }
            } catch {
            }
        }
        const refData = [
            useCustomersStore.getState().fetch(),
            useTechniciansStore.getState().fetch(),
            useAssetsStore.getState().fetch(),
            syncCurrentOrg(),
        ];

        void Promise.allSettled(refData).then(() => {
            setBooting(false);
            void useWorkOrdersStore.getState().fetch().catch(() => {});
            void useCasesStore.getState().fetch().catch(() => {});
        });

        void useInventoryStore.getState().fetch().catch(() => {});
        void useNotificationsStore.getState().fetch().catch(() => {});
        void useSlaStore.getState().fetchPolicies().catch(() => {});
        void useOperatorsStore.getState().fetch().catch(() => {});
    }, [token]);

    return { booting };
}
