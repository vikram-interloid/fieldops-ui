'use client';

import { LifeBuoy } from 'lucide-react';
import { PlaceholderPage } from '@/components/common/placeholder-page';

export default function ServiceRequestsPage() {
    return (
        <PlaceholderPage
            title="Service Requests"
            description="Manage inbound customer repair requests, triage workflows, initial assessments, and auto-dispatch conversion."
            category="Service Management"
            icon={LifeBuoy}
            plannedFeatures={[
                'Multi-channel ticket ingestion',
                'Automated priority classification',
                'Conversion to work orders & cases',
                'Customer self-service portal tracking',
            ]}
        />
    );
}
