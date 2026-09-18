'use client';

import { Briefcase } from 'lucide-react';
import { PlaceholderPage } from '@/components/common/placeholder-page';

export default function OrganizationPage() {
    return (
        <PlaceholderPage
            title="Organization Profile"
            description="Manage corporate entity settings, branch locations, operating business hours, regional tax profiles, and brand assets."
            category="Administration"
            icon={Briefcase}
            plannedFeatures={[
                'Corporate legal entity & tax profile',
                'Business hours & regional holiday calendars',
                'Branding, logos & PDF styling',
                'Branch & subsidiary hierarchy',
            ]}
        />
    );
}
