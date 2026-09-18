'use client';

import { FileText } from 'lucide-react';
import { PlaceholderPage } from '@/components/common/placeholder-page';

export default function ContractsPage() {
    return (
        <PlaceholderPage
            title="Service Contracts"
            description="Manage client service agreements, warranty coverage, renewal dates, covered equipment schedules, and entitlements."
            category="Service Management"
            icon={FileText}
            plannedFeatures={[
                'Warranty & service agreement lifecycle',
                'Covered asset entitlements & terms',
                'Contract renewal & expiration alerts',
                'Pre-negotiated labor and part rates',
            ]}
        />
    );
}
