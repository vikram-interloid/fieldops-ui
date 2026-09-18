'use client';

import { FileText } from 'lucide-react';
import { PlaceholderPage } from '@/components/common/placeholder-page';

export default function InvoicesPage() {
    return (
        <PlaceholderPage
            title="Invoices & Billing"
            description="Automate job billing, labor time tracking, part consumption invoices, billing batch exports, and account receivables."
            category="Commercial"
            icon={FileText}
            plannedFeatures={[
                'Auto-generation upon job completion',
                'Itemized parts & labor hourly tracking',
                'PDF invoice dispatch to customers',
                'ERP accounting integration sync',
            ]}
        />
    );
}
