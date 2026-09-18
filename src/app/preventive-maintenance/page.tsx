'use client';

import { CalendarCheck } from 'lucide-react';
import { PlaceholderPage } from '@/components/common/placeholder-page';

export default function PreventiveMaintenancePage() {
    return (
        <PlaceholderPage
            title="Preventive Maintenance"
            description="Automate recurring equipment service plans, inspection schedules, compliance checklists, and asset uptime routines."
            category="Service Management"
            icon={CalendarCheck}
            plannedFeatures={[
                'Recurring maintenance calendar rules',
                'Asset run-time & mileage triggers',
                'Inspection checklists & digital sign-offs',
                'Automated work order pre-generation',
            ]}
        />
    );
}
