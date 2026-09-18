'use client';

import { ReceiptText } from 'lucide-react';
import { PlaceholderPage } from '@/components/common/placeholder-page';

export default function QuotesPage() {
    return (
        <PlaceholderPage
            title="Quotes & Estimates"
            description="Generate field work estimates, part pricing proposals, customer approvals, and convert accepted quotes to work orders."
            category="Commercial"
            icon={ReceiptText}
            plannedFeatures={[
                'Instant field estimates generation',
                'Labor and material cost calculators',
                'Digital client signature & approval',
                'One-click conversion to active work order',
            ]}
        />
    );
}
