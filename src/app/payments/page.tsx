import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/layout/page-header';
import { PaymentsView } from '@/features/commercial/components/payments-view';

export default function PaymentsPage() {
    return (
        <PageContainer>
            <div className="space-y-6">
                <PageHeader
                    title="Payments & Collections"
                    description="Process credit cards, ACH transfers, record on-site technician payments, and monitor collection statuses."
                />
                <PaymentsView />
            </div>
        </PageContainer>
    );
}
