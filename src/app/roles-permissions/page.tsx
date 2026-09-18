'use client';

import { KeyRound } from 'lucide-react';
import { PlaceholderPage } from '@/components/common/placeholder-page';

export default function RolesPermissionsPage() {
    return (
        <PlaceholderPage
            title="Roles & Permissions"
            description="Manage fine-grained role-based access controls (RBAC), tenant permissions, field worker capabilities, and security policies."
            category="Administration"
            icon={KeyRound}
            plannedFeatures={[
                'Custom role definition & hierarchy',
                'Granular resource permission matrix',
                'Field visibility & action restrictions',
                'Multi-tenant authorization policies',
            ]}
        />
    );
}
