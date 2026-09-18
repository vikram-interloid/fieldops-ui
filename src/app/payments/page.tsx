'use client';

import { CreditCard } from 'lucide-react';
import { PlaceholderPage } from '@/components/common/placeholder-page';

export default function PaymentsPage() {
    return (
        <PlaceholderPage
            title="Payments & Collections"
            description="Process credit cards, ACH transfers, record on-site technician payments, and monitor collection statuses."
            category="Commercial"
            icon={CreditCard}
            plannedFeatures={[
                'On-site mobile card processing',
                'ACH & wire transfer reconciliations',
                'Payment gateway integrations',
                'Outstanding receivables aging report',
            ]}
        />
    );
}
