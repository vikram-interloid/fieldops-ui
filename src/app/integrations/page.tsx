'use client';

import { Blocks } from 'lucide-react';
import { PlaceholderPage } from '@/components/common/placeholder-page';

export default function IntegrationsPage() {
    return (
        <PlaceholderPage
            title="Integrations & Webhooks"
            description="Connect CRM, ERP, accounting software, IoT telematics devices, GPS fleet tracking, and REST webhook endpoints."
            category="Administration"
            icon={Blocks}
            plannedFeatures={[
                'QuickBooks & NetSuite ERP connectors',
                'Salesforce & HubSpot CRM synchronizers',
                'IoT telemetry & real-time GPS fleet feeds',
                'Custom outgoing webhooks & developer APIs',
            ]}
        />
    );
}
