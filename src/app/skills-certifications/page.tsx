'use client';

import { Award } from 'lucide-react';
import { PlaceholderPage } from '@/components/common/placeholder-page';

export default function SkillsCertificationsPage() {
    return (
        <PlaceholderPage
            title="Skills & Certifications"
            description="Manage technician accreditations, safety certificates, skill matrices, and qualification renewals."
            category="Workforce"
            icon={Award}
            plannedFeatures={[
                'Technician skill matrices',
                'Certification expiration tracking',
                'Automated skill-based dispatching',
                'Safety compliance records',
            ]}
        />
    );
}
